export function notebook(name: string, url: string, target: string) {
  const markdown = [
    "# " + name,
    "",
    "Notebook baseline gerado pelo KagglePilot. Leia as regras da competição e ajuste a métrica, a validação e os caminhos antes de executar.",
    "",
    "Competição: " + (url || "não informada"),
    "",
    "> Este notebook é um ponto de partida. Não representa uma solução otimizada nem garante pontuação."
  ].join("\n");
  const setup = `from pathlib import Path
import os, random, warnings
import numpy as np
import pandas as pd

SEED = 42
TARGET = ${JSON.stringify(target || "target")}
random.seed(SEED)
np.random.seed(SEED)
warnings.filterwarnings("ignore")

INPUT_DIR = Path("/kaggle/input")
files = list(INPUT_DIR.rglob("*.csv"))
print("CSVs encontrados:")
for file in files:
    print(file)
`;
  const load = `# Ajuste os nomes se a competição usar arquivos diferentes.
def find_csv(token):
    matches = [p for p in files if token.lower() in p.name.lower()]
    if len(matches) != 1:
        raise FileNotFoundError(f"Esperado exatamente um CSV contendo '{token}'. Encontrados: {matches}")
    return matches[0]

train_path = find_csv("train")
test_path = find_csv("test")
sample_path = find_csv("sample_submission")

train = pd.read_csv(train_path)
test = pd.read_csv(test_path)
sample = pd.read_csv(sample_path)

print("Train:", train.shape, "| Test:", test.shape, "| Sample:", sample.shape)
display(train.head())
display(train.isna().mean().sort_values(ascending=False).head(20).to_frame("missing_rate"))
assert TARGET in train.columns, f"Coluna alvo '{TARGET}' não existe no treino."
assert TARGET not in test.columns, "A coluna alvo não deveria estar no teste."
assert len(test) == len(sample), "Test e sample_submission têm quantidades diferentes de linhas."
`;
  const baseline = `from sklearn.compose import ColumnTransformer
from sklearn.impute import SimpleImputer
from sklearn.preprocessing import OneHotEncoder, StandardScaler, LabelEncoder
from sklearn.pipeline import Pipeline
from sklearn.model_selection import train_test_split
from sklearn.ensemble import RandomForestClassifier, RandomForestRegressor
from sklearn.metrics import accuracy_score, mean_squared_error, mean_absolute_error

# Remove colunas totalmente vazias e identifica recursos disponíveis.
X = train.drop(columns=[TARGET]).copy()
y = train[TARGET].copy()
X_test = test.reindex(columns=X.columns).copy()
usable = X.columns[X.notna().any()].tolist()
X, X_test = X[usable], X_test[usable]
numeric = X.select_dtypes(include=["number", "bool"]).columns.tolist()
categorical = [c for c in X.columns if c not in numeric]

is_classification = (y.dtype == "object" or str(y.dtype).startswith("category") or y.nunique() <= 20)
if is_classification and y.dtype == "object":
    y = LabelEncoder().fit_transform(y.astype(str))

numeric_pipe = Pipeline([("imputer", SimpleImputer(strategy="median")), ("scale", StandardScaler())])
categorical_pipe = Pipeline([("imputer", SimpleImputer(strategy="most_frequent")), ("onehot", OneHotEncoder(handle_unknown="ignore"))])
preprocessor = ColumnTransformer([
    ("num", numeric_pipe, numeric),
    ("cat", categorical_pipe, categorical)
])
estimator = RandomForestClassifier(n_estimators=300, random_state=SEED, n_jobs=-1, class_weight="balanced") if is_classification else RandomForestRegressor(n_estimators=300, random_state=SEED, n_jobs=-1)
model = Pipeline([("preprocess", preprocessor), ("model", estimator)])

stratify = y if is_classification and pd.Series(y).value_counts().min() >= 2 else None
X_train, X_valid, y_train, y_valid = train_test_split(
    X, y, test_size=0.2, random_state=SEED, stratify=stratify
)
model.fit(X_train, y_train)
valid_pred = model.predict(X_valid)
if is_classification:
    print("Validation accuracy (baseline; confirme a métrica oficial):", accuracy_score(y_valid, valid_pred))
else:
    print("Validation RMSE (baseline; confirme a métrica oficial):", mean_squared_error(y_valid, valid_pred) ** 0.5)
    print("Validation MAE:", mean_absolute_error(y_valid, valid_pred))

# Reajusta com todos os dados de treino e gera arquivo no formato do sample.
model.fit(X, y)
test_pred = model.predict(X_test)
submission = sample.copy()
prediction_columns = [c for c in sample.columns if c not in test.columns]
if len(prediction_columns) != 1:
    raise ValueError(f"Não foi possível identificar uma única coluna de previsão no sample: {prediction_columns}")
submission[prediction_columns[0]] = test_pred
submission.to_csv("/kaggle/working/submission.csv", index=False)
print("Gerado: /kaggle/working/submission.csv")
display(submission.head())
`;
  return {
    nbformat: 4, nbformat_minor: 5,
    metadata: { kernelspec: { display_name: "Python 3", language: "python", name: "python3" } },
    cells: [
      { cell_type: "markdown", metadata: {}, source: markdown.split("\n").map((line, i, all) => line + (i < all.length - 1 ? "\n" : "")) },
      ...[setup, load, baseline].map(source => ({ cell_type: "code", execution_count: null, metadata: {}, outputs: [], source: source.split("\n").map((line, i, all) => line + (i < all.length - 1 ? "\n" : "")) }))
    ]
  };
}