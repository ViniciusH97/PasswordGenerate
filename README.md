# PasswordGenerate — Verificador e Gerador de Senhas

Aplicação desktop em Electron, criada na disciplina de Engenharia de
Software II, para verificar a força de uma senha e gerar senhas fortes.
Tudo roda localmente: nenhuma senha digitada ou gerada sai do dispositivo
nem é registrada em log.

## O que faz

- **Gerador:** senhas de 8 a 128 caracteres (padrão 16), com pelo menos uma
  minúscula, uma maiúscula, um número e um símbolo.
- **Verificador:** classifica a senha como fraca, média ou forte por
  comprimento e classes de caracteres, e compara com uma lista local de
  senhas comuns (`wordlist/`).

## Decisões de segurança

- A geração usa **`crypto.getRandomValues`** (aleatoriedade criptográfica),
  nunca `Math.random()`, que é previsível e inadequado para senhas.
- A escolha de cada caractere usa **rejection sampling**, para não enviesar
  os primeiros caracteres do conjunto (viés de módulo).
- A senha gerada **não é impressa no console** nem enviada a servidor algum.
- No Electron, a lista de senhas comuns é lida pelo processo principal e
  entregue via `contextBridge`, com `nodeIntegration` desligado e
  `contextIsolation` ligado.

A lógica de geração fica isolada em [`password.js`](password.js), sem
dependência de interface, e é coberta por testes.

## Como rodar

```bash
git clone https://github.com/ViniciusH97/PasswordGenerate.git
cd PasswordGenerate
npm install
npm start
```

Abrir o `index.html` direto no navegador também funciona para gerar senhas;
só a comparação com a lista de senhas comuns depende do Electron.

## Testes

```bash
npm test
```

Os testes (`tests/password.test.js`, com o runner nativo do Node) cobrem
comprimento, garantia das quatro classes, unicidade, rejeição de
comprimentos inválidos e a estimativa de entropia.

## Limitações

- O verificador é uma heurística educacional (comprimento + classes + lista
  de senhas comuns), não um estimador de força como o zxcvbn: uma senha
  longa e previsível pode ser classificada como forte.
- Para uso real, prefira um gerenciador de senhas com gerador próprio e
  MFA ativado nas contas.
