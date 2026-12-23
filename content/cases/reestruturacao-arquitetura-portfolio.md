---
title: Reestruturação da arquitetura de dados para Gestão de Portfólio e OKRs
description: Da fragmentação de fontes e regras à construção de uma arquitetura mais centralizada, rastreável e preparada para evolução.
slug: reestruturacao-arquitetura-portfolio
area: Gestão de Portfólio e Governança de TI
role: Análise de dados, arquitetura da solução, automação e BI
technologies:
  - Power BI
  - Power Query
  - Dataflows
  - SharePoint
  - Power Apps
  - Power Automate
  - Excel
  - Office Scripts
before_steps:
  - Planilhas e listas segregadas por períodos e áreas
  - Tratamentos e regras distribuídos entre arquivos e relatórios
  - Atualizações manuais e consolidações recorrentes
  - Consumo analítico com maior dependência da origem
after_steps:
  - Entrada estruturada por aplicativo ou planilha padronizada
  - Validação e carga automatizada com registro de ocorrências
  - Repositório SharePoint consolidado para OKRs
  - Transformação reutilizável em Power Query e Dataflows
  - Modelos analíticos e painéis no Power BI
---

## O contexto

Atuando com dados na frente de Gestão de Portfólio de TI, participei da evolução de uma solução utilizada para organizar e acompanhar informações gerenciais, incluindo **objetivos e resultados-chave (OKRs)**.

O desafio não era apenas criar um novo dashboard. Era rever como os dados nasciam, como eram tratados, quem podia alterá-los e como chegavam às análises consumidas pela gestão.

Nesse processo, havia uma característica importante de negócio: **objetivos estratégicos são definidos em ciclos anuais, enquanto os objetivos táticos são revistos ao longo dos trimestres**. A arquitetura precisava representar essas relações sem pressupor que toda carga incluiria novamente os registros estratégicos.

## Diagnóstico: o que precisava mudar

O cenário anterior apresentava pontos de fragilidade que dificultavam a sustentação e a evolução da solução:

1. **Fragmentação das fontes.** Parte das informações estava distribuída entre planilhas e listas SharePoint organizadas por períodos e áreas.
2. **Transformações dispersas.** Regras de tratamento apareciam em diferentes consultas e relatórios, aumentando o esforço de manutenção.
3. **Estruturas pouco padronizadas.** Variações de campos e formatos dificultavam a consolidação, a comparação e a qualidade dos dados.
4. **Dependência de atividades manuais.** Parte do cadastro, da atualização e da preparação para consumo analítico exigia repetição de tarefas.
5. **Governança insuficiente para a expansão.** Era necessário melhorar os controles sobre entrada, relacionamento, rastreabilidade e acesso às informações.

Esses problemas mostravam que a melhoria precisava acontecer **na arquitetura dos dados e no processo de atualização**, não somente na camada visual.

## Minha atuação na solução

Trabalhei no levantamento dos problemas, no desenho da arquitetura proposta, na reorganização das estruturas e na implementação das integrações entre as ferramentas.

A abordagem foi separar responsabilidades: **entrada de dados, armazenamento, transformação e consumo analítico**. Assim, cada camada passou a ter uma finalidade mais clara e as regras puderam ser tratadas de forma mais consistente.

### 1. Consolidar a base operacional

Reorganizei as estruturas de OKRs para reduzir a dependência de listas separadas por área ou período. O desenho consolidou os registros estratégicos e táticos em estruturas próprias, preservando o relacionamento entre os dois níveis e as dimensões necessárias ao acompanhamento.

Isso simplificou a visão do conjunto, reduziu a manutenção de estruturas paralelas e criou uma base mais consistente para evolução.

### 2. Criar caminhos controlados de entrada

Estruturei dois modos de alimentação, adequados a necessidades distintas:

* **Cadastro e manutenção individual pelo Power Apps**, conectado às listas SharePoint.
* **Importação massiva por arquivos Excel padronizados**, preparada para o tratamento de múltiplos registros.

O aplicativo passou a funcionar como uma interface de negócio para o registro e a consulta dos OKRs. Para cargas em lote, a preparação do arquivo utiliza tratamentos e validações compatíveis com a estrutura esperada.

### 3. Automatizar o processo de carga

Com **Power Automate**, desenvolvi a orquestração da importação, envolvendo leitura de arquivos, validações, processamento dos registros e registro de eventos da execução.

O processo contempla mecanismos de acompanhamento, como logs, tratamento de rejeições e comunicação do resultado da carga. O objetivo é que o responsável consiga identificar o que foi processado e o que precisa ser corrigido, em vez de depender apenas de conferências manuais.

A implementação também exigiu atenção especial às relações entre **táticos e estratégicos**. Não basta importar linhas: é necessário respeitar a identidade dos registros e evitar associações incorretas.

### 4. Centralizar a preparação analítica

Na camada de transformação, utilizei **Power Query e Dataflows do Power BI Service** para organizar regras de tratamento e disponibilizar dados de maneira mais reutilizável.

A separação entre processamento e apresentação reduziu a necessidade de repetir etapas semelhantes nos relatórios e deu mais clareza ao fluxo até os painéis gerenciais.

### 5. Integrar o consumo no Power BI

Com as estruturas reorganizadas, o Power BI permaneceu como camada de consumo e análise, com foco na apresentação de indicadores e na navegação por informações de portfólio e OKRs.

O resultado é uma arquitetura mais organizada, em que entrada, persistência, transformação e visualização têm papéis definidos.

## Benefícios observados

Os principais ganhos da reestruturação foram qualitativos e estruturais:

* **Padronização:** menos variações entre estruturas e regras de tratamento.
* **Governança:** melhor definição dos caminhos de entrada e manutenção das informações.
* **Rastreabilidade:** acompanhamento das cargas por registros e ocorrências de processamento.
* **Redução de esforço manual:** substituição de atividades repetitivas por fluxos controlados.
* **Reutilização:** dados preparados para múltiplas análises sem reconstruir todo o tratamento.
* **Manutenibilidade:** maior clareza das responsabilidades de cada camada.
* **Escalabilidade funcional:** uma base mais adequada para incorporar novas áreas, ciclos e registros.

Não atribuo percentuais de produtividade ou economia sem uma medição formal que os sustente.

## Limitações técnicas e pontos de evolução

Uma arquitetura mais organizada não elimina todas as restrições das ferramentas. Operações sobre múltiplos itens no SharePoint, por exemplo, **não constituem uma transação única de banco de dados**. Por isso, cargas parciais, reconciliação, controle de duplicidades e reprocessamento precisam continuar sendo tratados com cuidado.

Outro ponto importante é o comportamento das cargas trimestrais: em determinados ciclos, são incluídos **apenas registros táticos**, vinculados a estratégicos cadastrados anteriormente. O tratamento desse cenário e as validações de integridade fazem parte das preocupações de evolução e robustez da solução.

Esses aspectos reforçaram uma das minhas principais conclusões: automatizar um processo não é apenas fazê-lo executar sozinho. É também definir como o sistema identifica erros, preserva relacionamentos e permite manutenção.

## O que este case representa para mim

Esta entrega reúne atividades que considero centrais na atuação com dados: entender o processo de negócio, diagnosticar fragilidades, estruturar informações, desenhar integrações, implementar soluções e documentar decisões.

Mais do que modernizar relatórios, o trabalho buscou **fortalecer a base que sustenta as análises e os processos de gestão**.

> **Nota sobre confidencialidade:** o fluxo visual desta página é conceitual. O relato não apresenta bases de dados, identificadores internos, regras restritas, credenciais ou informações corporativas sensíveis.
