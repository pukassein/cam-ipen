# Configuração do Supabase — CAM-IPEN

## 1. Criar o banco

1. Abra **Supabase Dashboard → SQL Editor → New query**.
2. Copie todo o conteúdo de [`supabase/schema.sql`](supabase/schema.sql).
3. Cole no editor e clique em **Run**.

O script cria tipos, seis tabelas, índices, validação de conflito de horários,
gatilhos, Row Level Security (RLS), políticas e os sete equipamentos iniciais.

## 2. Configurar autenticação por e-mail

Em **Authentication → Sign In / Providers → Email**:

- deixe **Enable Email provider** ativado;
- deixe **Confirm email** ativado;
- para produção, configure SMTP próprio em **Project Settings → Authentication → SMTP**.

Em **Authentication → URL Configuration**:

- **Site URL**: URL pública do site (em desenvolvimento, `http://localhost:3000`);
- **Redirect URLs**: adicione `http://localhost:3000/**` e a URL de produção com `/**`.

Sem SMTP próprio, o envio padrão do Supabase é indicado apenas para testes e pode
ter limites de entrega.

## 3. Conectar o frontend

Em **Project Settings → API**, copie a Project URL e a chave pública/anon.
Crie um arquivo `.env.local` na raiz (não use a `service_role` no navegador):

```env
VITE_SUPABASE_URL="https://SEU_PROJECT_REF.supabase.co"
VITE_SUPABASE_ANON_KEY="SUA_CHAVE_PUBLICA_ANON"
```

Reinicie `npm run dev` depois de alterar variáveis de ambiente.

## 4. Criar o primeiro administrador

1. Cadastre-se normalmente pela tela `/cadastro`.
2. Confirme o link recebido por e-mail.
3. No SQL Editor, execute uma única vez, substituindo o endereço:

```sql
update public.profiles
set role = 'admin'
where email = 'seu.email@ipen.br';
```

Novos cadastros sempre recebem `user`; ninguém consegue se promover pelo frontend.

## 5. Testar

1. Cadastre um endereço de e-mail real.
2. Confirme que aparece uma linha em **Authentication → Users** e em
   **Table Editor → profiles**.
3. Antes da confirmação, confirme que o login é recusado.
4. Clique no link do e-mail e faça login.
5. Teste **Recuperar senha** e o link de redefinição.

## Estado da integração

Autenticação, criação automática do perfil e recuperação de senha já usam
Supabase quando as variáveis acima existem. Sem elas, o modo demonstrativo atual
continua funcionando. A migração das operações de agenda/admin de `localStorage`
para consultas Supabase é o próximo passo de integração.
