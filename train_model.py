import pandas as pd
import numpy as np
import joblib
import os
from sklearn.model_selection import GroupShuffleSplit
from sklearn.compose import ColumnTransformer
from sklearn.preprocessing import StandardScaler, OneHotEncoder
from sklearn.impute import SimpleImputer
from sklearn.pipeline import Pipeline
from sklearn.ensemble import RandomForestClassifier
from sklearn.metrics import accuracy_score, classification_report, roc_auc_score

print("Loading StudentCourseFeatures.csv...")
df = pd.read_csv("StudentCourseFeatures.csv")
print(f"Dataset loaded: {df.shape[0]} rows, {df.shape[1]} columns")

# Target column
y = df["at_risk"]

# Features
X = df.drop(columns=["final_result", "at_risk", "id_student"])

# Numerical and categorical columns
numerical_columns = X.select_dtypes(include=["int64", "float64"]).columns.tolist()
categorical_columns = X.select_dtypes(include=["object", "string"]).columns.tolist()

print("Numerical features:", numerical_columns)
print("Categorical features:", categorical_columns)

# Group split by id_student to prevent data leakage across presentations
groups = df["id_student"]
splitter = GroupShuffleSplit(n_splits=1, test_size=0.2, random_state=42)
train_idx, test_idx = next(splitter.split(X, y, groups=groups))

X_train, X_test = X.iloc[train_idx], X.iloc[test_idx]
y_train, y_test = y.iloc[train_idx], y.iloc[test_idx]

print(f"Train set: {X_train.shape[0]} samples, Test set: {X_test.shape[0]} samples")

# Build preprocessing pipelines
numerical_transformer = Pipeline(steps=[
    ("imputer", SimpleImputer(strategy="median")),
    ("scaler", StandardScaler())
])

categorical_transformer = Pipeline(steps=[
    ("imputer", SimpleImputer(strategy="most_frequent")),
    ("encoder", OneHotEncoder(handle_unknown="ignore"))
])

preprocessor = ColumnTransformer(
    transformers=[
        ("num", numerical_transformer, numerical_columns),
        ("cat", categorical_transformer, categorical_columns)
    ]
)

# Full Random Forest pipeline
model = Pipeline(steps=[
    ("preprocessor", preprocessor),
    ("classifier", RandomForestClassifier(
        n_estimators=100,
        max_depth=10,
        class_weight="balanced",
        random_state=42,
        n_jobs=-1
    ))
])

print("Training Random Forest model...")
model.fit(X_train, y_train)

# Evaluation
y_pred = model.predict(X_test)
y_prob = model.predict_proba(X_test)[:, 1]

accuracy = accuracy_score(y_test, y_pred)
roc_auc = roc_auc_score(y_test, y_prob)

print("\nModel Evaluation:")
print(f"Accuracy: {accuracy:.4f}")
print(f"ROC-AUC: {roc_auc:.4f}")
print("\nClassification Report:\n", classification_report(y_test, y_pred))

# Precision@10% calculation
k = int(np.ceil(len(y_test) * 0.10))
top_indices = np.argsort(y_prob)[-k:]
p_at_10 = np.mean(np.array(y_test)[top_indices] == 1)
print(f"Precision@Top 10%: {p_at_10:.4f}")

# Save the model
model_path = "student_risk_model.pkl"
joblib.dump(model, model_path)
print(f"\nTrained model successfully serialized to: {model_path}")
