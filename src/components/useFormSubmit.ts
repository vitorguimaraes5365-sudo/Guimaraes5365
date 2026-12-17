"use client";
import { startTransition } from "react";

/**
 * O React 19 limpa formulários automaticamente após uma action. Em caso de erro de validação
 * isso apagaria o que a pessoa digitou; por isso enviamos manualmente, mantendo os campos.
 */
export function submitKeepingValues(action: (fd: FormData) => void) {
  return (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const fd = new FormData(e.currentTarget);
    startTransition(() => action(fd));
  };
}
