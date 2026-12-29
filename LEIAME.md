# RepoPulse Guard em português

O RepoPulse Guard mostra links locais quebrados em Markdown e variáveis usadas no código JavaScript ou TypeScript que faltam no arquivo .env.example da raiz.

## Experimente no Windows

Com Git e Node.js 24 ou superior instalados, abra o PowerShell na pasta repopulse-guard. Se baixou o ZIP, extraia primeiro e execute `git init` nessa pasta. O ZIP não inclui o histórico do Git.

```powershell
npm.cmd ci --ignore-scripts
npm.cmd run scan
npm.cmd test
```

A instalação usa o npm. Depois disso, a análise funciona offline. Para ver um alerta de exemplo, crie um arquivo chamado teste.md com o texto abaixo, salve e rode a análise novamente.

```md
[Guia](guia-inexistente.md)
```

O aviso broken-link indica o arquivo e a linha a corrigir. Apague o exemplo após o teste. Para missing-env, acrescente o nome seguido de = ao .env.example, sem credenciais.

## Comparar alterações

Em um repositório com pelo menos um commit, use `npm.cmd run scan -- --base HEAD`. O RepoPulse Guard ignora falhas que já existiam no mesmo arquivo para o mesmo destino, mesmo que a linha tenha mudado. Uma ocorrência extra conta como nova. Renomear o arquivo pode fazer um aviso antigo reaparecer.

Para verificar outro projeto, abra o PowerShell na raiz Git dele e execute `node "C:\caminho\repopulse-guard\src\cli.ts" scan`, ajustando o caminho. Acrescente `--json` para integrar com outras ferramentas.

A saída 0 significa que a análise passou, 1 indica problemas e 2 indica erro de execução. A análise não valida sites externos, âncoras nem nomes dinâmicos de variáveis. Consulte o [README](README.md) para os demais limites e instruções de contribuição.
