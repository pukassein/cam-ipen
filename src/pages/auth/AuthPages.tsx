import React, { useState } from 'react';
import { Link, useNavigate, useSearchParams } from 'react-router-dom';
import { ArrowLeft, KeyRound } from 'lucide-react';
import { useApp } from '../../contexts/AppContext';
import { authService } from '../../services/authService';

export const LoginPage: React.FC = () => {
  const { addToast } = useApp();
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitting(true);
    try {
      const { profile } = await authService.signIn(email.trim(), password);
      if (!profile.is_active) throw new Error('Esta conta foi desativada pela administração.');
      addToast({ title: 'Login realizado com sucesso', variant: 'success' });
      navigate(profile.role === 'admin' ? '/admin' : '/usuario');
    } catch (error) {
      addToast({
        title: 'Não foi possível entrar',
        description: error instanceof Error ? error.message : 'Confira seu e-mail e sua senha.',
        variant: 'error',
      });
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="mx-auto max-w-md px-4 py-12 sm:px-6 space-y-6">
      <Link to="/" className="inline-flex items-center gap-1.5 text-xs font-medium text-slate-600 hover:text-[#0a2540]">
        <ArrowLeft className="h-3.5 w-3.5" />
        <span>Voltar ao portal</span>
      </Link>

      <div className="border border-slate-200 bg-white p-6 space-y-5">
          <div>
            <p className="font-mono text-[11px] font-semibold text-[#0e7490]">
              ACESSO SEGURO
            </p>
            <h1 className="mt-1 font-display text-2xl font-bold text-[#0a2540]">Entrar</h1>
            <p className="mt-1 text-xs text-slate-600">
              Entre com o e-mail confirmado no seu cadastro.
            </p>
          </div>

          {searchParams.get('confirmed') === '1' && (
            <p className="border border-emerald-200 bg-emerald-50 p-3 text-xs text-emerald-900">
              E-mail confirmado. Sua conta já pode ser acessada.
            </p>
          )}

          <form onSubmit={handleLogin} className="space-y-4">
            <div>
              <label className="block text-xs font-medium text-slate-700">E-mail</label>
              <input
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className="mt-1 w-full border border-slate-300 px-3 py-2 text-sm"
              />
            </div>
            <div>
              <label className="block text-xs font-medium text-slate-700">
                Senha
              </label>
              <input
                type="password"
                required
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                className="mt-1 w-full border border-slate-300 px-3 py-2 text-sm"
              />
            </div>
            <button
              type="submit"
              className="w-full bg-[#0a2540] px-4 py-2.5 text-xs font-medium text-white hover:bg-[#123b66]"
            >
              {submitting ? 'Entrando…' : 'Entrar'}
            </button>
          </form>

          <div className="flex items-center justify-between border-t border-slate-100 pt-4 text-xs">
            <Link to="/cadastro" className="font-medium text-[#0e7490] hover:underline">
              Criar cadastro
            </Link>
            <Link to="/recuperar-senha" className="text-slate-600 hover:underline">
              Recuperar senha
            </Link>
          </div>
      </div>
    </div>
  );
};

export const RegisterPage: React.FC = () => {
  const { addToast } = useApp();

  const [fullName, setFullName] = useState('');
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [institution, setInstitution] = useState('IPEN/CNEN');
  const [department, setDepartment] = useState('');
  const [academicCategory, setAcademicCategory] = useState('Pesquisador');
  const [supervisorName, setSupervisorName] = useState('');
  const [password, setPassword] = useState('');
  const [passwordConfirmation, setPasswordConfirmation] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [confirmationEmail, setConfirmationEmail] = useState('');

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!fullName.trim() || !email.trim() || !institution.trim()) return;
    if (password !== passwordConfirmation) {
      addToast({ title: 'As senhas não coincidem', description: 'Digite a mesma senha nos dois campos.', variant: 'warning' });
      return;
    }
    setSubmitting(true);
    try {
      await authService.signUp({
        full_name: fullName.trim(), email: email.trim(), password,
        phone: phone.trim() || undefined, institution: institution.trim(),
        department: department.trim() || undefined, academic_category: academicCategory,
        supervisor_name: supervisorName.trim() || undefined,
      });
      setConfirmationEmail(email.trim());
      addToast({ title: 'Confirme seu e-mail para ativar a conta', variant: 'success' });
    } catch (error) {
      addToast({ title: 'Não foi possível criar a conta', description: error instanceof Error ? error.message : 'Tente novamente.', variant: 'error' });
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="mx-auto max-w-xl px-4 py-12 sm:px-6">
      {confirmationEmail ? (
        <div className="border border-emerald-200 bg-emerald-50 p-6 space-y-3 text-sm text-emerald-950">
          <h1 className="font-display text-xl font-bold">Verifique sua caixa de entrada</h1>
          <p>Enviamos um link de confirmação para <strong>{confirmationEmail}</strong>.</p>
          <p className="text-xs">Abra o link antes de tentar entrar. Confira também a pasta de spam.</p>
          <Link to="/login" className="inline-block text-xs font-semibold underline">Voltar ao login</Link>
        </div>
      ) : <form onSubmit={handleSubmit} className="border border-slate-200 bg-white p-6 space-y-4">
        <div>
          <p className="font-mono text-[11px] font-semibold text-[#0e7490]">NOVO CADASTRO</p>
          <h1 className="mt-1 font-display text-2xl font-bold text-[#0a2540]">Criar conta de usuário</h1>
        </div>

        <div className="grid gap-4 sm:grid-cols-2">
          <div className="sm:col-span-2">
            <label className="block text-xs font-medium text-slate-700">Nome completo *</label>
            <input
              type="text"
              required
              value={fullName}
              onChange={(e) => setFullName(e.target.value)}
              className="mt-1 w-full border border-slate-300 px-3 py-2 text-sm"
            />
          </div>
          <div>
            <label className="block text-xs font-medium text-slate-700">E-mail *</label>
            <input
              type="email"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              className="mt-1 w-full border border-slate-300 px-3 py-2 text-sm"
            />
          </div>
          <div>
            <label className="block text-xs font-medium text-slate-700">Telefone</label>
            <input
              type="tel"
              value={phone}
              onChange={(e) => setPhone(e.target.value)}
              className="mt-1 w-full border border-slate-300 px-3 py-2 text-sm"
            />
          </div>
          <div>
            <label className="block text-xs font-medium text-slate-700">Instituição *</label>
            <input
              type="text"
              required
              value={institution}
              onChange={(e) => setInstitution(e.target.value)}
              className="mt-1 w-full border border-slate-300 px-3 py-2 text-sm"
            />
          </div>
          <div>
            <label className="block text-xs font-medium text-slate-700">Departamento / Centro</label>
            <input
              type="text"
              value={department}
              onChange={(e) => setDepartment(e.target.value)}
              className="mt-1 w-full border border-slate-300 px-3 py-2 text-sm"
            />
          </div>
          <div>
            <label className="block text-xs font-medium text-slate-700">Categoria acadêmica / profissional</label>
            <select
              value={academicCategory}
              onChange={(e) => setAcademicCategory(e.target.value)}
              className="mt-1 w-full border border-slate-300 bg-white px-3 py-2 text-sm"
            >
              <option value="Pesquisador">Pesquisador</option>
              <option value="Docente / Orientador">Docente / Orientador</option>
              <option value="Doutorando">Doutorando</option>
              <option value="Mestrando">Mestrando</option>
              <option value="Iniciação Científica">Iniciação Científica</option>
              <option value="Técnico">Técnico</option>
              <option value="Setor Privado / Externo">Setor Privado / Externo</option>
            </select>
          </div>
          <div>
            <label className="block text-xs font-medium text-slate-700">Orientador (se aplicável)</label>
            <input
              type="text"
              value={supervisorName}
              onChange={(e) => setSupervisorName(e.target.value)}
              className="mt-1 w-full border border-slate-300 px-3 py-2 text-sm"
            />
          </div>
          <div className="sm:col-span-2 border-t border-slate-100 pt-4">
            <label className="block text-xs font-medium text-slate-700">Senha *</label>
            <input type="password" required minLength={8} value={password}
              onChange={(e) => setPassword(e.target.value)} autoComplete="new-password"
              className="mt-1 w-full border border-slate-300 px-3 py-2 text-sm" />
            <p className="mt-1 text-[11px] text-slate-500">Use pelo menos 8 caracteres.</p>
          </div>
          <div className="sm:col-span-2">
            <label className="block text-xs font-medium text-slate-700">Confirmar senha *</label>
            <input type="password" required minLength={8} value={passwordConfirmation}
              onChange={(e) => setPasswordConfirmation(e.target.value)} autoComplete="new-password"
              className={`mt-1 w-full border px-3 py-2 text-sm ${passwordConfirmation && password !== passwordConfirmation ? 'border-rose-400' : 'border-slate-300'}`} />
            {passwordConfirmation && password !== passwordConfirmation && (
              <p className="mt-1 text-[11px] text-rose-700">As senhas não coincidem.</p>
            )}
          </div>
        </div>

        <div className="flex items-center justify-between border-t border-slate-100 pt-4">
          <Link to="/login" className="text-xs font-medium text-[#0e7490] hover:underline">
            Voltar ao login
          </Link>
          <button
            type="submit"
            className="bg-[#0a2540] px-5 py-2 text-xs font-medium text-white hover:bg-[#123b66]"
          >
            {submitting ? 'Cadastrando…' : 'Cadastrar'}
          </button>
        </div>
      </form>}
    </div>
  );
};

export const PasswordRecoveryPage: React.FC = () => {
  const { addToast } = useApp();
  const [email, setEmail] = useState('');
  const [sent, setSent] = useState(false);

  return (
    <div className="mx-auto max-w-md px-4 py-14 sm:px-6">
      <div className="border border-slate-200 bg-white p-6 space-y-4">
        <div className="flex items-center gap-2 text-[#0a2540]">
          <KeyRound className="h-5 w-5" />
          <h1 className="font-display text-xl font-bold">Recuperar senha</h1>
        </div>
        <p className="text-xs text-slate-600">
          Enviaremos um link seguro para redefinir sua senha.
        </p>
        {sent ? (
          <p className="border border-emerald-200 bg-emerald-50 p-3 text-xs text-emerald-900">
            Se o endereço estiver cadastrado, as instruções foram enviadas para <strong>{email}</strong>.
          </p>
        ) : (
          <form
            onSubmit={async (e) => {
              e.preventDefault();
              try {
                await authService.resetPassword(email.trim());
                addToast({ title: 'Instruções enviadas', variant: 'success' });
              } catch (error) {
                addToast({
                  title: 'Não foi possível enviar',
                  description: error instanceof Error ? error.message : undefined,
                  variant: 'error',
                });
                return;
              }
              setSent(true);
            }}
            className="space-y-4"
          >
            <input
              type="email"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="nome@ipen.br"
              className="w-full border border-slate-300 px-3 py-2 text-sm"
            />
            <button
              type="submit"
              className="w-full bg-[#0a2540] px-4 py-2 text-xs font-medium text-white"
            >
              Enviar instruções
            </button>
          </form>
        )}
        <Link to="/login" className="block text-xs font-medium text-[#0e7490] hover:underline">
          Voltar ao login
        </Link>
      </div>
    </div>
  );
};

export const ResetPasswordPage: React.FC = () => {
  const { addToast } = useApp();
  const navigate = useNavigate();
  const [password, setPassword] = useState('');
  const [confirmation, setConfirmation] = useState('');

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (password !== confirmation) {
      addToast({ title: 'As senhas não coincidem', variant: 'warning' });
      return;
    }
    try {
      await authService.updatePassword(password);
      addToast({ title: 'Senha atualizada com sucesso', variant: 'success' });
      navigate('/login');
    } catch (error) {
      addToast({
        title: 'Não foi possível atualizar a senha',
        description: error instanceof Error ? error.message : undefined,
        variant: 'error',
      });
    }
  };

  return (
    <div className="mx-auto max-w-md px-4 py-14 sm:px-6">
      <form onSubmit={handleSubmit} className="border border-slate-200 bg-white p-6 space-y-4">
        <h1 className="font-display text-xl font-bold text-[#0a2540]">Criar nova senha</h1>
        <input type="password" required minLength={8} value={password}
          onChange={(e) => setPassword(e.target.value)} placeholder="Nova senha (mínimo 8 caracteres)"
          className="w-full border border-slate-300 px-3 py-2 text-sm" />
        <input type="password" required minLength={8} value={confirmation}
          onChange={(e) => setConfirmation(e.target.value)} placeholder="Confirme a nova senha"
          className="w-full border border-slate-300 px-3 py-2 text-sm" />
        <button type="submit" className="w-full bg-[#0a2540] px-4 py-2 text-xs font-medium text-white">
          Atualizar senha
        </button>
      </form>
    </div>
  );
};
