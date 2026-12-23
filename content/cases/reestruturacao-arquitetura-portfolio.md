---
title: Reestruturação da arquitetura de dados para Gestão de Portfólio
description: Um relato sobre a modernização da arquitetura de dados de Gestão de Portfólio, desde o diagnóstico das fragilidades até a implementação da nova solução.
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

Cheguei ao Sem Parar em meados de abril de 2025 com o objetivo de cuidar especificamente dos dados de quatro áreas sob a gestão de um dos diretores de TI. Este case está inserido no contexto de Gestão de Portfólio, uma dessas quatro áreas.

Para facilitar a compreensão do contexto, vale dizer que essa área é relativamente nova dentro da Vice-Presidência de TI. Deve ter algo em torno de quatro anos de existência. A área nasceu como uma parceira estratégica do vice-presidente e vem se estruturando desde então.

Basicamente, entrei na empresa como analista de dados com o objetivo de cuidar de toda a estratégia de geração, consolidação, tratamento e visualização dos dados. O desafio estava para além de criar um dashboard mais bonito ou de fácil utilização. Minha meta era rever como os dados nasciam, como eram tratados, quem podia alterá-los e como chegavam às análises consumidas pela gestão.

A área de Gestão de Portfólio é responsável por organizar e acompanhar os OKRs (Objectives and Key Results, ou Objetivos e Resultados-Chave) de toda a VP de TI, em ciclos anuais e trimestrais. Podemos resumir essa dinâmica da seguinte maneira: os objetivos estratégicos são definidos em ciclos anuais, enquanto os objetivos táticos e roadmap de ações são criados e acompanhados ao longo dos trimestres.

## Diagnóstico: o que precisava mudar

Quando cheguei, o cenário apresentava pontos de fragilidade que dificultavam a sustentação e a evolução da solução:

1. Fragmentação das fontes. Parte das informações estava distribuída entre planilhas de Excel e listas de SharePoint organizadas por períodos e áreas distintas. Ou seja, a cada ciclo eram criadas novas listas com informações daquele ciclo em particular

2. Transformações dispersas. Regras de tratamento apareciam em diferentes consultas e relatórios, aumentando o esforço de manutenção. Cada arquivo de Power BI (.pbix) tinha um tratamento específico feito no Power Query para aquele relatório.

3. Estruturas pouco padronizadas. Variações de campos e formatos (no Excel e Sharepoint) dificultavam a consolidação, a comparação e a qualidade dos dados. Como cada tabela era criada para um ciclo próprio, a tabela vinha com nomes de campos, tipagem e estruturas diferentes.

4. Dependência de atividades manuais. Parte do cadastro, da atualização e da preparação para consumo analítico exigia repetição de tarefas. O processo de criação de cada lista também exigia criação de colunas calculadas para validações específicas. Isso consumia muito tempo no processo de input das informações.

5. Governança insuficiente para a expansão. Era necessário melhorar os controles de entrada, relacionamento, rastreabilidade e acesso às informações. Tudo era feito manualmente e muitas pessoas da VP tinham acesso às tabelas e podiam incluir, editar ou excluir linhas.

Esses problemas mostravam que a melhoria precisava acontecer na arquitetura dos dados e no processo de atualização, não somente na camada visual, que era feita em Power BI.

## Ferramentas disponíveis

As ferramentas que tínhamos à disposição eram as seguintes:

- Power BI: que era utilizado para o tratamento e a visualização dos dados de cada dashboard da área.

- Excel: que era utilizado como fonte de dados de algumas iniciativas específicas.

- SharePoint: que era utilizado como fonte oficial dos dados da área.

- Power Automate: ainda não utilizado.

- Power Apps: ainda não utilizado.

Embora tivéssemos boas ferramentas à disposição, ainda faltava uma estrutura que nos permitisse aproveitar melhor esses recursos nas etapas de ingestão, tratamento, processamento e visualização dos dados.

## Elaboração da solução

Só depois de entender todo o cenário, as regras de negócio e as ferramentas disponíveis é que comecei a trabalhar no levantamento dos principais gargalos, no desenho de uma nova arquitetura, na reorganização das estruturas de dados e na implementação das integrações entre as ferramentas. Precisava fazer tudo isso enquanto continuava atendendo às necessidades cotidianas da área e das demais áreas da nossa diretoria.

A abordagem que adotei foi dividir a arquitetura em quatro camadas, cada uma com sua própria responsabilidade: entrada de dados, armazenamento, transformação e consumo analítico. Dessa forma, cada camada passou a ter uma finalidade mais clara, permitindo que as regras de negócio e de tratamento dos dados fossem aplicadas de maneira mais consistente.

### Evolução da arquitetura de dados

A imagem abaixo apresenta uma comparação entre a arquitetura anterior e a solução implementada, destacando a evolução dos processos de entrada, armazenamento, tratamento e consumo analítico dos dados.

![Comparação entre a arquitetura anterior e a nova arquitetura de dados dos OKRs, incluindo Power Apps, Excel, Power Automate, SharePoint, Dataflows e Power BI](/assets/uploads/fluxo-dados-okrs.png)

*Figura 1. Evolução da arquitetura de dados para Gestão de Portfólio de TI.*

### 1. Consolidar a base operacional

Reorganizei as estruturas de OKRs para reduzir a dependência de listas separadas por área ou período, preservando os relacionamentos entre os objetivos estratégicos e táticos, bem como as dimensões necessárias ao acompanhamento dos resultados.

Conseguimos consolidar as estruturas de acompanhamento dos OKRs das diferentes Business Units (BUs), ou Unidades de Negócio, com as quais trabalhamos e criar tabelas unificadas que contêm todos os campos necessários para a identificação e o acompanhamento dos resultados. Isso facilitou a visualização do conjunto, reduziu a necessidade de manutenção de estruturas paralelas e criou uma base mais consistente para futuras evoluções.

A modelagem dimensional que utilizei foi o Star Schema, ou esquema estrela, que funciona muito bem com o Power BI e está alinhada às boas práticas de modelagem de dados para fins analíticos.

Para quem não está familiarizado com o termo, o Star Schema é uma forma de organizar os dados em tabelas fato, que armazenam os registros que queremos analisar, e tabelas dimensão, que permitem contextualizar, classificar e filtrar esses registros.

Além disso, utilizei uma estrutura hierárquica de relacionamentos do tipo parent-child (pai e filho) entre as tabelas fato do modelo, respeitando a própria lógica de negócio da área. Ou seja, um objetivo estratégico pode ter vários objetivos táticos vinculados a ele e, por sua vez, cada objetivo tático pode ter diversos planos de ação associados.

As tabelas criadas foram as seguintes:

Tabelas fato

- OKRs Estratégicos (tabela pai).

- OKRs Táticos (vinculada à tabela de OKRs Estratégicos).

- Roadmaps de Ações (vinculada à tabela de OKRs Táticos).

Tabelas dimensão

- Pilar.

- Product Owner.

- Business Owner.

- Business Unit.

- Unidade de Medida.

- Unidade de Medida (tabela dimensão)

Só com esta implementação, o ganho no Power BI já foi notório!

### 2. Criar caminhos controlados de entrada

Percebi que havia a necessidade de organizar melhor a maneira como os dados entravam em nossa base. Como mencionei anteriormente, muitos usuários tinham acesso direto às listas do SharePoint, e isso sempre me incomodou. Sempre considerei muito arriscado para uma operação que tantas pessoas tivessem acesso direto aos dados brutos, principalmente com permissões para incluir, alterar e excluir registros.

Pensando nisso, estruturei duas formas de alimentar a base de dados, cada uma voltada a uma necessidade específica.

#### Criação de uma aplicação para ingestão e edição de dados

Utilizei o Power Apps e sua integração nativa com o SharePoint para criar um aplicativo de cadastro e manutenção individual dos OKRs, conectado às listas que já havia criado. Com isso, eu resolveria pelo menos três problemas:

1. Reduziria a necessidade de acesso direto dos usuários aos dados brutos, contribuindo para a preservação da integridade da base e dando à nossa área maior controle sobre a governança dos dados.

2. Entregaria uma ferramenta mais amigável para o cadastro, a edição, a inativação e o acompanhamento dos OKRs.

3. Garantiria que os dados passassem por validações e tratamentos preliminares antes mesmo de serem armazenados na base, eliminando boa parte do tratamento que anteriormente era necessário em razão da tipagem incorreta dos campos, como datas e valores numéricos registrados em formato de texto.

#### Criação de um processo automatizado de carga massiva de dados

Depois de criar a aplicação, trabalhei na elaboração de uma automação que permitisse a importação massiva de dados por meio de arquivos Excel padronizados.

Como o aplicativo passou a funcionar como uma interface de negócio para o cadastro e a consulta individual dos OKRs, eu precisava desenvolver uma solução que também permitisse a realização de cargas em lote. Afinal, durante os ciclos anuais e trimestrais, muitos OKRs novos precisavam ser cadastrados para serem geridos ao longo do ano.

Para isso, precisei estruturar um arquivo Excel de uma maneira muito específica para utilizá-lo como uma espécie de “mensageiro” das informações até nossa lista oficial do SharePoint. Esse arquivo continha tanto as colunas necessárias para o preenchimento das informações quanto camadas de validação e tratamento preliminar dos dados, antes mesmo de serem enviados ao SharePoint.

Esse modelo de arquivo Excel contava com os seguintes recursos:

- Office Scripts para geração de identificadores únicos (IDs) para cada OKR estratégico, tático e roadmap de ações. Dessa forma, no que diz respeito à identificação e ao relacionamento dos registros, ficava a cargo do analista de portfólio apenas vincular os códigos dos registros pais aos respectivos filhos.

- Uma camada de tratamento em Power Query, responsável por processar e limpar os dados inseridos pelos analistas, além de separar as informações que alimentariam as tabelas dimensão daquelas que alimentariam as tabelas fato.

- Office Scripts para validação das informações, desenvolvidos especificamente para verificar a conformidade dos dados com as regras de negócio estabelecidas.

- Uma tabela de auditoria, responsável por reunir os resultados das validações e indicar se o arquivo estava apto ou não para ser importado para o SharePoint.

Para quem não está familiarizado com os Office Scripts, trata-se de um recurso da Microsoft que permite automatizar tarefas no Excel por meio de scripts escritos em TypeScript, uma linguagem de programação baseada em JavaScript.

Com o Power Automate, desenvolvi a orquestração de todo o processo de importação, envolvendo a leitura do arquivo Excel, as validações, o processamento dos registros e o registro das ocorrências durante a execução.

No contexto de dados, a orquestração consiste em coordenar a execução de diferentes tarefas, respeitando a ordem, as condições e as dependências existentes entre elas.

Cada lote de importação recebe automaticamente um GUID (Globally Unique Identifier, ou Identificador Globalmente Único), gerado pelo próprio Power Automate. Esse identificador permite distinguir um lote dos demais e rastrear as operações relacionadas a ele.

Todas as etapas do processamento passaram a ser registradas em tabelas de controle de lotes e de importações, permitindo o acompanhamento de cada execução.

A partir daí, consegui implementar outros mecanismos de monitoramento e tratamento de erros, entre eles:

- Logs de execução, ou seja, registros das ocorrências durante o processamento dos dados.

- Tratamento de rejeições, com a geração automática de um arquivo Excel contendo os registros rejeitados durante a importação e seu envio ao responsável pelas correções.

- Notificações via Microsoft Teams, comunicando os resultados de cada carga aos responsáveis.

- Um dashboard no Power BI, desenvolvido especificamente para o monitoramento das importações e a identificação de possíveis gargalos no processo.

O objetivo era permitir que o responsável pela carga conseguisse identificar o que havia sido processado e o que precisava ser corrigido, sem depender exclusivamente de conferências manuais.

A implementação também exigiu atenção especial aos relacionamentos entre OKRs estratégicos, táticos e roadmaps de ações. Afinal, não bastava importar linhas de uma planilha. Era necessário preservar a identidade de cada registro e garantir que os vínculos entre eles fossem respeitados.

Para isso, configurei o fluxo no Power Automate de maneira que, durante a gravação dos dados no SharePoint, fossem respeitadas as regras de relacionamento definidas nas listas, contribuindo para a integridade referencial dos dados e a rastreabilidade de todo o processo.

A integridade referencial, nesse contexto, diz respeito à garantia de que os relacionamentos entre os registros sejam válidos. Por exemplo, que um OKR tático esteja vinculado a um OKR estratégico existente e que um roadmap de ações esteja vinculado ao respectivo OKR tático.

#### Centralizar a preparação analítica

Na camada de transformação, utilizei o Power Query e os Dataflows do Power BI Service para centralizar as regras de tratamento dos dados e disponibilizar as informações de maneira que pudessem ser reutilizadas em todos os dashboards e nas demais análises que eventualmente precisássemos realizar.

Para quem não está familiarizado com os Dataflows (fluxos de dados), trata-se de um recurso que permite realizar processos de extração, transformação e carregamento de dados (ETL, do inglês Extract, Transform and Load) na nuvem, disponibilizando os dados já tratados para consumo por diferentes relatórios e modelos analíticos.

Ou seja, uma vez que os dados são armazenados no SharePoint, nossos Dataflows realizam a carga desses dados, executando na nuvem todas as etapas de tratamento, cálculo e distribuição das informações entre as tabelas fato e dimensão que compõem o modelo de dados do Power BI.

Essa separação entre processamento e apresentação reduziu a necessidade de repetir as mesmas etapas de tratamento em diferentes relatórios e trouxe mais clareza ao caminho percorrido pelos dados, desde sua origem até os painéis executivos.

#### Integrar o consumo no Power BI

Com as estruturas reorganizadas, o Power BI permaneceu como a camada de consumo e análise dos dados, com foco na apresentação de indicadores e na exploração das informações de portfólio.

O resultado foi uma arquitetura mais organizada, em que as etapas de entrada, armazenamento, transformação e visualização dos dados passaram a ter responsabilidades bem definidas e processos de manutenção próprios, reduzindo consideravelmente o retrabalho.

## Benefícios observados

Os principais ganhos da reestruturação foram qualitativos e estruturais.

- Padronização: redução das variações entre as estruturas de armazenamento e as regras de tratamento dos dados.

- Governança: melhor definição dos processos de entrada, atualização e manutenção das informações.

- Rastreabilidade: possibilidade de acompanhar cada carga por meio dos registros e das ocorrências de processamento.

- Redução do esforço manual: substituição de atividades manuais e repetitivas por fluxos automatizados e controlados.

- Reutilização: disponibilização de dados previamente tratados para diferentes análises, sem a necessidade de reconstruir todo o processo de tratamento a cada novo relatório.

- Manutenibilidade: maior facilidade para identificar, corrigir e implementar melhorias em cada camada da arquitetura, em razão da separação de responsabilidades.

- Escalabilidade funcional: uma estrutura mais adequada para incorporar novas unidades de negócio (BUs), ciclos e registros, sem a necessidade de criar novas estruturas a cada expansão.

- Monitoramento: possibilidade de acompanhar as diferentes etapas do processamento e identificar os principais gargalos no processo de ingestão dos dados.

- Documentação: maior facilidade para explicar a qualquer pessoa o funcionamento de toda a arquitetura de dados da área, suas regras de negócio e seus processos, sem muita dor de cabeça.

Não realizei nenhum estudo quantitativo para mensurar os ganhos de tempo e produtividade da equipe, mas, além dos ganhos operacionais, foi notória a mudança de mentalidade da área em relação à maneira como os dados são gerados, tratados, armazenados e consumidos.

## Limitações técnicas e pontos de evolução

Uma arquitetura mais organizada não elimina todas as limitações técnicas das ferramentas com as quais trabalhei. As operações que envolvem múltiplos registros no SharePoint, por exemplo, não constituem uma única transação de banco de dados.

Para facilitar o entendimento, imagine que eu precise importar 1.000 registros para uma lista do SharePoint e que, por algum motivo, o processo seja interrompido após a gravação de 600 deles. Os 600 registros já gravados permanecerão na lista, mesmo que os outros 400 não tenham sido processados.

Em um banco de dados relacional, poderíamos utilizar o princípio da atomicidade, uma propriedade das transações que permite que todas as operações de uma mesma transação sejam concluídas com sucesso ou, em caso de falha, desfeitas integralmente.

Por isso, questões como cargas parciais, reconciliação dos dados (conferência entre os registros de origem e destino), controle de duplicidades e reprocessamento precisam continuar sendo tratadas com bastante zelo.

Outro ponto importante diz respeito à dinâmica das cargas trimestrais. Como mencionei no início deste texto, os objetivos estratégicos são definidos anualmente, enquanto os táticos são definidos trimestralmente.

Ou seja, em determinados ciclos, precisamos importar apenas novos OKRs táticos e seus respectivos planos de ação, vinculando-os aos OKRs estratégicos cadastrados anteriormente.

O aprimoramento das validações para contemplar esse cenário, evitando tanto a duplicação de registros estratégicos quanto a criação de registros táticos sem os devidos vínculos, faz parte dos próximos passos de evolução da solução.

Esses aspectos reforçaram uma das principais conclusões a que cheguei durante o desenvolvimento deste trabalho. Automatizar um processo vai muito além de fazê-lo funcionar sozinho. Envolve também pensar em como o sistema identificará e tratará eventuais falhas, preservará a integridade dos dados e permitirá que o processo seja corrigido, reexecutado e mantido ao longo do tempo.

## O que este case representa para mim

Esta entrega reúne uma série de atividades que considero fundamentais para quem trabalha com dados, como entender os processos de negócio, diagnosticar fragilidades, estruturar informações, desenhar integrações, implementar soluções e documentar as decisões tomadas ao longo do caminho.

Também percebo que o trabalho que desenvolvi vai além das atividades tradicionalmente associadas à análise de dados, envolvendo conceitos e práticas de engenharia de dados, arquitetura de dados, governança e automação de processos.

Por tudo o que apresentei aqui, considero este case uma entrega bastante robusta de Business Intelligence para a área de Gestão de Portfólio de TI do Sem Parar.

Ah, e, nesse ínterim, também modernizei os dashboards no Power BI.

Mas posso dizer que o grande mérito desse trabalho foi fortalecer a base que sustenta as análises e os processos de gestão.

Esse foi o nosso maior ganho.

Nota sobre confidencialidade: o fluxo visual desta página é conceitual. O relato não apresenta bases de dados, identificadores internos, regras restritas, credenciais ou informações corporativas sensíveis.
