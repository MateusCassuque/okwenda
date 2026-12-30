"use client";

import { useMemo, useState, type FormEvent } from "react";
import { AnimatePresence, motion } from "framer-motion";
import {
  AlertCircle,
  Check,
  Eye,
  EyeOff,
  KeyRound,
  Loader2,
  Mail,
  Pencil,
  ShieldCheck,
  Sparkles,
  Trash2,
  UserPlus,
  UserRound,
  Users,
} from "lucide-react";
import { ConfirmDialog } from "@/components/admin/confirm-dialog";
import { Modal } from "@/components/admin/modal";
import { useToast } from "@/components/providers/toast-provider";
import { ApiClientError, apiFetch } from "@/lib/api-client";
import { ROLE_DESCRIPTIONS, ROLE_LABELS } from "@/lib/constants";
import { createUserSchema, updateUserSchema } from "@/lib/validations/user";
import { cn, formatDate, initials } from "@/lib/utils";
import type { Profile, UserRole } from "@/types";

interface UsersManagerProps {
  initialUsers: Profile[];
  currentUserId: string;
}

type ModalState =
  | { kind: "closed" }
  | { kind: "create" }
  | { kind: "edit"; user: Profile }
  | { kind: "password"; user: Profile };

function generatePassword() {
  const letters = "ABCDEFGHJKLMNPQRSTUVWXYZabcdefghijkmnopqrstuvwxyz";
  const digits = "23456789";
  const symbols = "!@#$%+-_";
  const all = letters + digits + symbols;
  const pick = (source: string) => source[Math.floor(Math.random() * source.length)];
  const chars = [pick(letters.toUpperCase()), pick(letters.toLowerCase()), pick(digits), pick(symbols)];
  while (chars.length < 14) chars.push(pick(all));
  for (let index = chars.length - 1; index > 0; index -= 1) {
    const swap = Math.floor(Math.random() * (index + 1));
    [chars[index], chars[swap]] = [chars[swap], chars[index]];
  }
  return chars.join("");
}

function FieldError({ message }: { message?: string }) {
  if (!message) return null;
  return (
    <p role="alert" className="field-error">
      <AlertCircle className="mt-px h-3.5 w-3.5 shrink-0" aria-hidden="true" />
      {message}
    </p>
  );
}

export function UsersManager({ initialUsers, currentUserId }: UsersManagerProps) {
  const toast = useToast();
  const [users, setUsers] = useState<Profile[]>(initialUsers);
  const [modal, setModal] = useState<ModalState>({ kind: "closed" });
  const [deleteTarget, setDeleteTarget] = useState<Profile | null>(null);

  // Criar
  const [createForm, setCreateForm] = useState({
    full_name: "",
    email: "",
    password: "",
    role: "agent" as UserRole,
  });
  const [createErrors, setCreateErrors] = useState<Record<string, string>>({});
  const [createError, setCreateError] = useState<string | null>(null);

  // Editar
  const [editForm, setEditForm] = useState({ full_name: "", role: "agent" as UserRole });
  const [editErrors, setEditErrors] = useState<Record<string, string>>({});
  const [editError, setEditError] = useState<string | null>(null);

  // Repor palavra-passe
  const [passwordForm, setPasswordForm] = useState({ password: "", confirm: "" });
  const [passwordError, setPasswordError] = useState<string | null>(null);
  const [showPassword, setShowPassword] = useState(false);
  const [saving, setSaving] = useState(false);

  const adminCount = useMemo(() => users.filter((user) => user.role === "admin").length, [users]);
  const agentCount = users.length - adminCount;

  const closeModal = () => {
    if (saving) return;
    setModal({ kind: "closed" });
    setCreateErrors({});
    setCreateError(null);
    setEditErrors({});
    setEditError(null);
    setPasswordError(null);
    setShowPassword(false);
  };

  const openCreate = () => {
    setCreateForm({ full_name: "", email: "", password: "", role: "agent" });
    setCreateErrors({});
    setCreateError(null);
    setModal({ kind: "create" });
  };

  const openEdit = (user: Profile) => {
    setEditForm({ full_name: user.full_name, role: user.role });
    setEditErrors({});
    setEditError(null);
    setModal({ kind: "edit", user });
  };

  const openPassword = (user: Profile) => {
    setPasswordForm({ password: "", confirm: "" });
    setPasswordError(null);
    setShowPassword(false);
    setModal({ kind: "password", user });
  };

  const isSelf = (user: Profile) => user.id === currentUserId;
  const isLastAdmin = (user: Profile) => user.role === "admin" && adminCount <= 1;
  const deleteBlockedReason = (user: Profile) =>
    isSelf(user)
      ? "Não pode eliminar a sua própria conta."
      : isLastAdmin(user)
        ? "Tem de existir pelo menos um administrador."
        : null;

  const handleCreate = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setCreateError(null);
    const parsed = createUserSchema.safeParse(createForm);
    if (!parsed.success) {
      const next: Record<string, string> = {};
      for (const [field, messages] of Object.entries(parsed.error.flatten().fieldErrors)) {
        if (messages?.[0]) next[field] = messages[0];
      }
      setCreateErrors(next);
      return;
    }
    setSaving(true);
    try {
      const response = await apiFetch<{ ok: boolean; data: Profile }>("/api/admin/users", {
        method: "POST",
        json: parsed.data,
      });
      setUsers((current) => [...current, response.data]);
      toast.success(`${response.data.full_name} pode agora iniciar sessão no painel.`, "Utilizador criado");
      setModal({ kind: "closed" });
    } catch (err) {
      if (err instanceof ApiClientError) {
        if (err.fieldErrors) setCreateErrors(err.fieldErrors);
        setCreateError(err.message);
      } else {
        setCreateError("Não foi possível criar o utilizador.");
      }
    } finally {
      setSaving(false);
    }
  };

  const handleEdit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (modal.kind !== "edit") return;
    const target = modal.user;
    setEditError(null);
    const parsed = updateUserSchema.safeParse({
      full_name: editForm.full_name,
      role: isSelf(target) ? target.role : editForm.role,
    });
    if (!parsed.success) {
      const next: Record<string, string> = {};
      for (const [field, messages] of Object.entries(parsed.error.flatten().fieldErrors)) {
        if (messages?.[0]) next[field] = messages[0];
      }
      setEditErrors(next);
      return;
    }
    setSaving(true);
    try {
      const response = await apiFetch<{ ok: boolean; data: Profile }>(`/api/admin/users/${target.id}`, {
        method: "PATCH",
        json: parsed.data,
      });
      setUsers((current) => current.map((user) => (user.id === target.id ? response.data : user)));
      toast.success("O perfil do utilizador foi atualizado.");
      setModal({ kind: "closed" });
    } catch (err) {
      if (err instanceof ApiClientError) {
        if (err.fieldErrors) setEditErrors(err.fieldErrors);
        setEditError(err.message);
      } else {
        setEditError("Não foi possível atualizar o utilizador.");
      }
    } finally {
      setSaving(false);
    }
  };

  const handlePassword = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (modal.kind !== "password") return;
    const target = modal.user;
    setPasswordError(null);
    if (passwordForm.password !== passwordForm.confirm) {
      setPasswordError("As palavras-passe não coincidem.");
      return;
    }
    const parsed = updateUserSchema.safeParse({ password: passwordForm.password });
    if (!parsed.success) {
      setPasswordError(parsed.error.flatten().fieldErrors.password?.[0] ?? "Palavra-passe inválida.");
      return;
    }
    setSaving(true);
    try {
      await apiFetch(`/api/admin/users/${target.id}`, {
        method: "PATCH",
        json: { password: passwordForm.password },
      });
      toast.success(`A palavra-passe de ${target.full_name} foi redefinida. Partilhe-a por um canal seguro.`);
      setModal({ kind: "closed" });
    } catch (err) {
      setPasswordError(err instanceof ApiClientError ? err.message : "Não foi possível redefinir a palavra-passe.");
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async () => {
    if (!deleteTarget) return;
    const target = deleteTarget;
    try {
      await apiFetch(`/api/admin/users/${target.id}`, { method: "DELETE" });
      setUsers((current) => current.filter((user) => user.id !== target.id));
      toast.success(`A conta de ${target.full_name} foi eliminada.`);
      setDeleteTarget(null);
    } catch (err) {
      toast.error(err instanceof ApiClientError ? err.message : "Não foi possível eliminar o utilizador.");
    }
  };

  return (
    <div className="space-y-5">
      {/* Resumo */}
      <section className="grid grid-cols-3 gap-3.5" aria-label="Resumo de utilizadores">
        <div className="admin-card p-4 sm:p-5">
          <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-ink-950 text-brand-amber">
            <Users className="h-[18px] w-[18px]" aria-hidden="true" />
          </span>
          <p className="mt-4 font-display text-[2rem] font-medium leading-none text-ink-950">{users.length}</p>
          <p className="mt-1.5 text-[12.5px] font-semibold text-slateink">Contas no painel</p>
        </div>
        <div className="admin-card p-4 sm:p-5">
          <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-brand-blue/10 text-brand-blue">
            <ShieldCheck className="h-[18px] w-[18px]" aria-hidden="true" />
          </span>
          <p className="mt-4 font-display text-[2rem] font-medium leading-none text-ink-950">{adminCount}</p>
          <p className="mt-1.5 text-[12.5px] font-semibold text-slateink">
            {adminCount === 1 ? "Administrador" : "Administradores"}
          </p>
        </div>
        <div className="admin-card p-4 sm:p-5">
          <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-emerald-50 text-emerald-700">
            <UserRound className="h-[18px] w-[18px]" aria-hidden="true" />
          </span>
          <p className="mt-4 font-display text-[2rem] font-medium leading-none text-ink-950">{agentCount}</p>
          <p className="mt-1.5 text-[12.5px] font-semibold text-slateink">
            {agentCount === 1 ? "Agente comercial" : "Agentes comerciais"}
          </p>
        </div>
      </section>

      <section className="admin-card overflow-hidden" aria-labelledby="equipa-titulo">
        <div className="flex flex-col gap-3 border-b border-ink-900/[0.07] px-5 py-5 sm:flex-row sm:items-center sm:justify-between sm:px-6">
          <div>
            <h2 id="equipa-titulo" className="text-[15px] font-bold text-ink-950">
              Equipa Okwenda
            </h2>
            <p className="mt-0.5 text-[12.5px] text-slateink">
              Pode alterar nomes, perfis e palavras-passe a qualquer momento.
            </p>
          </div>
          <button type="button" onClick={openCreate} className="btn btn-navy btn-sm shrink-0">
            <UserPlus className="h-4 w-4" aria-hidden="true" />
            Novo utilizador
          </button>
        </div>

        {/* Tabela (desktop) */}
        <div className="hidden overflow-x-auto md:block">
          <table className="w-full min-w-[720px] border-collapse text-left">
            <thead>
              <tr className="border-b border-ink-900/[0.07] bg-ivory-50 text-[11px] font-bold uppercase tracking-[0.14em] text-slateink">
                <th scope="col" className="px-6 py-3.5">Utilizador</th>
                <th scope="col" className="px-4 py-3.5">Perfil</th>
                <th scope="col" className="px-4 py-3.5">Criado em</th>
                <th scope="col" className="px-6 py-3.5 text-right">Ações</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-ink-900/[0.06]">
              <AnimatePresence initial={false}>
                {users.map((user) => {
                  const blocked = deleteBlockedReason(user);
                  return (
                    <motion.tr
                      key={user.id}
                      layout
                      initial={{ opacity: 0 }}
                      animate={{ opacity: 1 }}
                      exit={{ opacity: 0 }}
                      className="align-middle transition-colors hover:bg-ivory-50/70"
                    >
                      <td className="px-6 py-4">
                        <div className="flex items-center gap-3.5">
                          <span
                            aria-hidden="true"
                            className={cn(
                              "flex h-10 w-10 shrink-0 items-center justify-center rounded-full text-[12px] font-extrabold",
                              user.role === "admin"
                                ? "bg-ink-950 text-brand-amber"
                                : "bg-brand-blue/10 text-brand-blue",
                            )}
                          >
                            {initials(user.full_name || user.email)}
                          </span>
                          <div className="min-w-0">
                            <p className="flex flex-wrap items-center gap-2 text-[14px] font-bold text-ink-950">
                              <span className="truncate">{user.full_name}</span>
                              {isSelf(user) ? (
                                <span className="rounded-full bg-brand-blue/10 px-2 py-0.5 text-[10.5px] font-bold uppercase tracking-[0.1em] text-brand-blue">
                                  Você
                                </span>
                              ) : null}
                            </p>
                            <p className="mt-0.5 flex items-center gap-1.5 truncate text-[12.5px] text-slateink">
                              <Mail className="h-3 w-3 shrink-0" aria-hidden="true" />
                              {user.email}
                            </p>
                          </div>
                        </div>
                      </td>
                      <td className="px-4 py-4">
                        <span
                          className={cn(
                            "chip",
                            user.role === "admin"
                              ? "bg-ink-950 text-brand-amber ring-ink-950"
                              : "bg-emerald-50 text-emerald-700 ring-emerald-600/20",
                          )}
                        >
                          {user.role === "admin" ? (
                            <ShieldCheck className="h-3 w-3" aria-hidden="true" />
                          ) : (
                            <UserRound className="h-3 w-3" aria-hidden="true" />
                          )}
                          {ROLE_LABELS[user.role]}
                        </span>
                      </td>
                      <td className="whitespace-nowrap px-4 py-4 text-[13px] text-slateink">
                        {formatDate(user.created_at)}
                      </td>
                      <td className="px-6 py-4">
                        <div className="flex items-center justify-end gap-1.5">
                          <button
                            type="button"
                            onClick={() => openEdit(user)}
                            className="inline-flex h-8 items-center gap-1.5 rounded-lg border border-ink-900/10 px-2.5 text-[12.5px] font-semibold text-ink-800 transition hover:border-brand-blue hover:bg-brand-blue hover:text-white"
                            aria-label={`Editar ${user.full_name}`}
                          >
                            <Pencil className="h-3.5 w-3.5" aria-hidden="true" />
                            Editar
                          </button>
                          <button
                            type="button"
                            onClick={() => openPassword(user)}
                            className="inline-flex h-8 items-center gap-1.5 rounded-lg border border-ink-900/10 px-2.5 text-[12.5px] font-semibold text-ink-800 transition hover:border-brand-navy hover:bg-brand-navy hover:text-white"
                            aria-label={`Repor palavra-passe de ${user.full_name}`}
                          >
                            <KeyRound className="h-3.5 w-3.5" aria-hidden="true" />
                            Palavra-passe
                          </button>
                          <button
                            type="button"
                            onClick={() => setDeleteTarget(user)}
                            disabled={Boolean(blocked)}
                            title={blocked ?? undefined}
                            className="inline-flex h-8 w-8 items-center justify-center rounded-lg text-slateink transition hover:bg-rose-50 hover:text-brand-red focus-visible:ring-2 focus-visible:ring-brand-red disabled:cursor-not-allowed disabled:opacity-35 disabled:hover:bg-transparent disabled:hover:text-slateink"
                            aria-label={
                              blocked ? `Eliminar ${user.full_name} (indisponível: ${blocked})` : `Eliminar ${user.full_name}`
                            }
                          >
                            <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
                          </button>
                        </div>
                      </td>
                    </motion.tr>
                  );
                })}
              </AnimatePresence>
            </tbody>
          </table>
        </div>

        {/* Cartões (mobile) */}
        <ul className="divide-y divide-ink-900/[0.06] md:hidden">
          {users.map((user) => {
            const blocked = deleteBlockedReason(user);
            return (
              <li key={user.id} className="p-4 sm:p-5">
                <div className="flex items-start gap-3.5">
                  <span
                    aria-hidden="true"
                    className={cn(
                      "flex h-11 w-11 shrink-0 items-center justify-center rounded-full text-[13px] font-extrabold",
                      user.role === "admin" ? "bg-ink-950 text-brand-amber" : "bg-brand-blue/10 text-brand-blue",
                    )}
                  >
                    {initials(user.full_name || user.email)}
                  </span>
                  <div className="min-w-0 flex-1">
                    <p className="flex flex-wrap items-center gap-2 text-[14.5px] font-bold text-ink-950">
                      <span className="truncate">{user.full_name}</span>
                      {isSelf(user) ? (
                        <span className="rounded-full bg-brand-blue/10 px-2 py-0.5 text-[10px] font-bold uppercase tracking-[0.1em] text-brand-blue">
                          Você
                        </span>
                      ) : null}
                    </p>
                    <p className="mt-0.5 truncate text-[12.5px] text-slateink">{user.email}</p>
                    <div className="mt-2 flex flex-wrap items-center gap-2">
                      <span
                        className={cn(
                          "chip",
                          user.role === "admin"
                            ? "bg-ink-950 text-brand-amber ring-ink-950"
                            : "bg-emerald-50 text-emerald-700 ring-emerald-600/20",
                        )}
                      >
                        {ROLE_LABELS[user.role]}
                      </span>
                      <span className="text-[12px] text-slateink">Desde {formatDate(user.created_at)}</span>
                    </div>
                  </div>
                </div>
                <div className="mt-3.5 flex flex-wrap gap-2">
                  <button type="button" onClick={() => openEdit(user)} className="btn btn-outline btn-sm flex-1 justify-center">
                    <Pencil className="h-3.5 w-3.5" aria-hidden="true" />
                    Editar
                  </button>
                  <button
                    type="button"
                    onClick={() => openPassword(user)}
                    className="btn btn-outline btn-sm flex-1 justify-center"
                  >
                    <KeyRound className="h-3.5 w-3.5" aria-hidden="true" />
                    Palavra-passe
                  </button>
                  <button
                    type="button"
                    onClick={() => setDeleteTarget(user)}
                    disabled={Boolean(blocked)}
                    title={blocked ?? undefined}
                    className="btn btn-outline-danger btn-sm h-8 w-9 justify-center px-0 disabled:cursor-not-allowed disabled:opacity-35"
                    aria-label={
                      blocked ? `Eliminar ${user.full_name} (indisponível: ${blocked})` : `Eliminar ${user.full_name}`
                    }
                  >
                    <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
                  </button>
                </div>
                {blocked ? <p className="mt-2 text-[12px] text-slateink/85">{blocked}</p> : null}
              </li>
            );
          })}
        </ul>
      </section>

      <div className="grid gap-4 lg:grid-cols-2">
        <section className="rounded-2xl border border-ink-900/[0.07] bg-white/70 p-5">
          <div className="flex items-start gap-3">
            <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-ink-950 text-brand-amber">
              <ShieldCheck className="h-[18px] w-[18px]" aria-hidden="true" />
            </span>
            <div>
              <h3 className="text-[14px] font-bold text-ink-950">Administrador</h3>
              <p className="mt-1 text-[13px] leading-relaxed text-slateink">{ROLE_DESCRIPTIONS.admin}</p>
            </div>
          </div>
        </section>
        <section className="rounded-2xl border border-ink-900/[0.07] bg-white/70 p-5">
          <div className="flex items-start gap-3">
            <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-brand-blue/10 text-brand-blue">
              <UserRound className="h-[18px] w-[18px]" aria-hidden="true" />
            </span>
            <div>
              <h3 className="text-[14px] font-bold text-ink-950">Agente comercial</h3>
              <p className="mt-1 text-[13px] leading-relaxed text-slateink">{ROLE_DESCRIPTIONS.agent}</p>
            </div>
          </div>
        </section>
      </div>

      {/* Modal: criar */}
      <Modal
        open={modal.kind === "create"}
        onClose={closeModal}
        title="Novo utilizador"
        description="A conta fica ativa de imediato. Partilhe as credenciais iniciais por um canal seguro."
        footer={
          <>
            <button type="button" onClick={closeModal} disabled={saving} className="btn btn-outline">
              Cancelar
            </button>
            <button type="submit" form="create-user-form" disabled={saving} className="btn btn-navy">
              {saving ? <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" /> : <UserPlus className="h-4 w-4" aria-hidden="true" />}
              {saving ? "A criar…" : "Criar utilizador"}
            </button>
          </>
        }
      >
        <form id="create-user-form" onSubmit={handleCreate} noValidate className="space-y-5">
          {createError ? (
            <div
              role="alert"
              className="flex items-start gap-3 rounded-2xl border border-rose-200 bg-rose-50 px-4 py-3.5 text-[13.5px] font-medium leading-snug text-rose-800"
            >
              <AlertCircle className="mt-0.5 h-[18px] w-[18px] shrink-0 text-rose-600" aria-hidden="true" />
              <span>{createError}</span>
            </div>
          ) : null}

          <div>
            <label htmlFor="new-full_name" className="label">
              Nome completo <span className="text-brand-red">*</span>
            </label>
            <input
              id="new-full_name"
              type="text"
              autoComplete="off"
              value={createForm.full_name}
              onChange={(event) => setCreateForm((current) => ({ ...current, full_name: event.target.value }))}
              placeholder="Ex.: Ana Manuel"
              aria-invalid={Boolean(createErrors.full_name)}
              className={cn("input", createErrors.full_name && "input-invalid")}
            />
            <FieldError message={createErrors.full_name} />
          </div>

          <div>
            <label htmlFor="new-email" className="label">
              Email <span className="text-brand-red">*</span>
            </label>
            <input
              id="new-email"
              type="email"
              autoComplete="off"
              inputMode="email"
              value={createForm.email}
              onChange={(event) => setCreateForm((current) => ({ ...current, email: event.target.value }))}
              placeholder="nome@okwenda.ao"
              aria-invalid={Boolean(createErrors.email)}
              className={cn("input", createErrors.email && "input-invalid")}
            />
            <FieldError message={createErrors.email} />
          </div>

          <div>
            <label htmlFor="new-password" className="label">
              Palavra-passe inicial <span className="text-brand-red">*</span>
            </label>
            <div className="flex gap-2">
              <div className="relative min-w-0 flex-1">
                <input
                  id="new-password"
                  type={showPassword ? "text" : "password"}
                  autoComplete="new-password"
                  value={createForm.password}
                  onChange={(event) => setCreateForm((current) => ({ ...current, password: event.target.value }))}
                  placeholder="Mínimo 8 caracteres, com letras e números"
                  aria-invalid={Boolean(createErrors.password)}
                  aria-describedby="new-password-hint"
                  className={cn("input pr-11", createErrors.password && "input-invalid")}
                />
                <button
                  type="button"
                  onClick={() => setShowPassword((current) => !current)}
                  className="absolute right-2 top-1/2 flex h-8 w-8 -translate-y-1/2 items-center justify-center rounded-lg text-slateink transition hover:bg-ink-900/[0.05]"
                  aria-label={showPassword ? "Ocultar palavra-passe" : "Mostrar palavra-passe"}
                >
                  {showPassword ? <EyeOff className="h-4 w-4" aria-hidden="true" /> : <Eye className="h-4 w-4" aria-hidden="true" />}
                </button>
              </div>
              <button
                type="button"
                onClick={() => {
                  const password = generatePassword();
                  setCreateForm((current) => ({ ...current, password }));
                  setShowPassword(true);
                }}
                className="btn btn-outline btn-sm shrink-0"
              >
                <Sparkles className="h-3.5 w-3.5" aria-hidden="true" />
                Gerar
              </button>
            </div>
            <p id="new-password-hint" className="mt-1.5 text-[12px] text-slateink/80">
              Mínimo 8 caracteres, com pelo menos uma letra e um número.
            </p>
            <FieldError message={createErrors.password} />
          </div>

          <fieldset>
            <legend className="label">Perfil de acesso</legend>
            <div className="mt-1 grid gap-2.5 sm:grid-cols-2">
              {(["agent", "admin"] as UserRole[]).map((role) => {
                const selected = createForm.role === role;
                return (
                  <label
                    key={role}
                    className={cn(
                      "flex cursor-pointer items-start gap-2.5 rounded-2xl border p-3.5 transition",
                      selected ? "border-brand-blue bg-sky-50/70 ring-1 ring-brand-blue" : "border-ink-900/10 hover:border-ink-900/25",
                    )}
                  >
                    <input
                      type="radio"
                      name="create-role"
                      value={role}
                      checked={selected}
                      onChange={() => setCreateForm((current) => ({ ...current, role }))}
                      className="mt-0.5 h-4 w-4 accent-[#0C6FE8]"
                    />
                    <span>
                      <span className="block text-[13.5px] font-bold text-ink-950">{ROLE_LABELS[role]}</span>
                      <span className="mt-0.5 block text-[12px] leading-snug text-slateink">{ROLE_DESCRIPTIONS[role]}</span>
                    </span>
                  </label>
                );
              })}
            </div>
          </fieldset>
        </form>
      </Modal>

      {/* Modal: editar */}
      {modal.kind === "edit" ? (
        <Modal
          open
          onClose={closeModal}
          title={`Editar ${modal.user.full_name}`}
          description={modal.user.email}
          footer={
            <>
              <button type="button" onClick={closeModal} disabled={saving} className="btn btn-outline">
                Cancelar
              </button>
              <button type="submit" form="edit-user-form" disabled={saving} className="btn btn-navy">
                {saving ? <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" /> : <Check className="h-4 w-4" aria-hidden="true" />}
                {saving ? "A guardar…" : "Guardar alterações"}
              </button>
            </>
          }
        >
          <form id="edit-user-form" onSubmit={handleEdit} noValidate className="space-y-5">
            {editError ? (
              <div
                role="alert"
                className="flex items-start gap-3 rounded-2xl border border-rose-200 bg-rose-50 px-4 py-3.5 text-[13.5px] font-medium leading-snug text-rose-800"
              >
                <AlertCircle className="mt-0.5 h-[18px] w-[18px] shrink-0 text-rose-600" aria-hidden="true" />
                <span>{editError}</span>
              </div>
            ) : null}

            <div>
              <label htmlFor="edit-full_name" className="label">
                Nome completo <span className="text-brand-red">*</span>
              </label>
              <input
                id="edit-full_name"
                type="text"
                autoComplete="off"
                value={editForm.full_name}
                onChange={(event) => setEditForm((current) => ({ ...current, full_name: event.target.value }))}
                aria-invalid={Boolean(editErrors.full_name)}
                className={cn("input", editErrors.full_name && "input-invalid")}
              />
              <FieldError message={editErrors.full_name} />
            </div>

            <div>
              <label htmlFor="edit-role" className="label">
                Perfil de acesso
              </label>
              <select
                id="edit-role"
                value={editForm.role}
                disabled={isSelf(modal.user) || isLastAdmin(modal.user)}
                onChange={(event) => setEditForm((current) => ({ ...current, role: event.target.value as UserRole }))}
                className="select disabled:cursor-not-allowed disabled:bg-ivory-100 disabled:text-slateink"
              >
                <option value="agent">{ROLE_LABELS.agent}</option>
                <option value="admin">{ROLE_LABELS.admin}</option>
              </select>
              {isSelf(modal.user) ? (
                <p className="mt-1.5 text-[12.5px] text-slateink">
                  Não pode alterar o seu próprio perfil de administrador. Peça a outro administrador.
                </p>
              ) : isLastAdmin(modal.user) ? (
                <p className="mt-1.5 text-[12.5px] text-slateink">
                  Este é o único administrador. Promova outro utilizador antes de alterar este perfil.
                </p>
              ) : (
                <p className="mt-1.5 text-[12.5px] text-slateink">{ROLE_DESCRIPTIONS[editForm.role]}</p>
              )}
              <FieldError message={editErrors.role} />
            </div>
          </form>
        </Modal>
      ) : null}

      {/* Modal: repor palavra-passe */}
      {modal.kind === "password" ? (
        <Modal
          open
          onClose={closeModal}
          title="Repor palavra-passe"
          description={`Defina uma nova palavra-passe para ${modal.user.full_name} (${modal.user.email}).`}
          size="sm"
          footer={
            <>
              <button type="button" onClick={closeModal} disabled={saving} className="btn btn-outline">
                Cancelar
              </button>
              <button type="submit" form="password-user-form" disabled={saving} className="btn btn-navy">
                {saving ? <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" /> : <KeyRound className="h-4 w-4" aria-hidden="true" />}
                {saving ? "A guardar…" : "Redefinir palavra-passe"}
              </button>
            </>
          }
        >
          <form id="password-user-form" onSubmit={handlePassword} noValidate className="space-y-5">
            {passwordError ? (
              <div
                role="alert"
                className="flex items-start gap-3 rounded-2xl border border-rose-200 bg-rose-50 px-4 py-3.5 text-[13.5px] font-medium leading-snug text-rose-800"
              >
                <AlertCircle className="mt-0.5 h-[18px] w-[18px] shrink-0 text-rose-600" aria-hidden="true" />
                <span>{passwordError}</span>
              </div>
            ) : null}

            <div>
              <label htmlFor="reset-password" className="label">
                Nova palavra-passe <span className="text-brand-red">*</span>
              </label>
              <div className="flex gap-2">
                <div className="relative min-w-0 flex-1">
                  <input
                    id="reset-password"
                    type={showPassword ? "text" : "password"}
                    autoComplete="new-password"
                    value={passwordForm.password}
                    onChange={(event) => setPasswordForm((current) => ({ ...current, password: event.target.value }))}
                    placeholder="Mínimo 8 caracteres"
                    className="input pr-11"
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword((current) => !current)}
                    className="absolute right-2 top-1/2 flex h-8 w-8 -translate-y-1/2 items-center justify-center rounded-lg text-slateink transition hover:bg-ink-900/[0.05]"
                    aria-label={showPassword ? "Ocultar palavra-passe" : "Mostrar palavra-passe"}
                  >
                    {showPassword ? <EyeOff className="h-4 w-4" aria-hidden="true" /> : <Eye className="h-4 w-4" aria-hidden="true" />}
                  </button>
                </div>
                <button
                  type="button"
                  onClick={() => {
                    const password = generatePassword();
                    setPasswordForm({ password, confirm: password });
                    setShowPassword(true);
                  }}
                  className="btn btn-outline btn-sm shrink-0"
                >
                  <Sparkles className="h-3.5 w-3.5" aria-hidden="true" />
                  Gerar
                </button>
              </div>
            </div>

            <div>
              <label htmlFor="reset-confirm" className="label">
                Confirmar palavra-passe <span className="text-brand-red">*</span>
              </label>
              <input
                id="reset-confirm"
                type={showPassword ? "text" : "password"}
                autoComplete="new-password"
                value={passwordForm.confirm}
                onChange={(event) => setPasswordForm((current) => ({ ...current, confirm: event.target.value }))}
                placeholder="Repita a nova palavra-passe"
                className="input"
              />
            </div>

            <p className="rounded-2xl bg-ivory-100 px-4 py-3 text-[12.5px] leading-relaxed text-slateink">
              A sessão atual do utilizador mantém-se até expirar; peça-lhe para terminar sessão nos dispositivos
              partilhados. Partilhe a nova palavra-passe por um canal seguro.
            </p>
          </form>
        </Modal>
      ) : null}

      <ConfirmDialog
        open={Boolean(deleteTarget)}
        title="Eliminar utilizador?"
        message={
          deleteTarget
            ? `A conta de ${deleteTarget.full_name} (${deleteTarget.email}) perde imediatamente o acesso ao painel. As leads e notas criadas por este utilizador mantêm-se no histórico. Esta ação não pode ser revertida.`
            : ""
        }
        confirmLabel="Eliminar utilizador"
        onClose={() => setDeleteTarget(null)}
        onConfirm={handleDelete}
      />
    </div>
  );
}
