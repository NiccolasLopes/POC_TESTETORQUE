# POC Teste Torque

Demonstração navegável do fluxo de inspeções offshore (DROPS, LSA, W&C, LGI).

## Como rodar

```bash
cd "POC TESTE TORQUE"
npm install
npm run dev
```

Abra o endereço que o Vite mostrar (geralmente `http://localhost:5173`).

## Perfis de demo

| Perfil | O que faz |
|--------|-----------|
| Analista | Cria Jobs e atribui inspetor |
| Inspetor | Preenche itens e envia para qualidade |
| Qualidade | Aprova/reprova **item a item** |
| Cliente | Só visualiza (filtro por cliente) |

## Escopo da POC

- Sem offline/sync
- Dados em memória (mock)
- Formulários simplificados por tipo de inspeção
- Aprovação da Qualidade por item
