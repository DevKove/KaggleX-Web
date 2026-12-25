export function notebook(name: string, url: string, target: string) {
  return {
    nbformat: 4,
    nbformat_minor: 5,
    metadata: { kernelspec: { display_name: "Python 3", language: "python", name: "python3" } },
    cells: [
      {
        cell_type: "markdown", metadata: {},
        source: ["# " + name + "\nNotebook inicial gerado pelo KagglePilot. Revise as regras oficiais.\nCompetição: " + (url || "não informada")]
      },
      {
        cell_type: "code", execution_count: null, metadata: {}, outputs: [],
        source: ["import random\nimport numpy as np\nimport pandas as pd\n\nSEED = 42\nrandom.seed(SEED)\nnp.random.seed(SEED)\nINPUT_DIR = '/kaggle/input'\nprint('Arquivos:', __import__('os').listdir(INPUT_DIR))"]
      },
      {
        cell_type: "code", execution_count: null, metadata: {}, outputs: [],
        source: ["# Ajuste os caminhos após inspecionar os arquivos.\nTARGET = " + JSON.stringify(target || "target") + "\n# train = pd.read_csv('/kaggle/input/competicao/train.csv')\n# test = pd.read_csv('/kaggle/input/competicao/test.csv')"]
      }
    ]
  };
}
