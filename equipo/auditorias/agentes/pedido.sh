#!/usr/bin/env bash
# Canal de pedidos del equipo de auditoría de BrandIA: issues de GitHub en ezegarcia-crypto/build101.
#
# Crear un pedido (si ya hay uno abierto con el mismo título, le suma un comentario en vez de duplicarlo):
#   equipo/auditorias/agentes/pedido.sh crear \
#     --para eze|juanpedro|rodrigo|los-tres --urgencia hoy|semana --linea cobros \
#     --titulo "Revisar pagos aprobados del 7 al 14/12" --auditor "Auditor de Dinero" \
#     --reunion "semanal del 7/12" --informe equipo/auditorias/informes/2026-12-07-reunion-semanal.md \
#     --que "..." --porque "..." --verificacion "..."
#
# Listar los pedidos (abiertos, y los cerrados desde una fecha) con sus comentarios, para la reunión siguiente:
#   equipo/auditorias/agentes/pedido.sh listar 2026-12-07
#
# Reglas: nunca poner contraseñas, claves ni tokens en un pedido; nunca escribir "@usuario" en el texto (el aviso
# lo manda GitHub al asignar). Solo lo usan los agentes del equipo de auditoría y quien los supervise.
set -euo pipefail

REPO="ezegarcia-crypto/build101"
RAMA_INFORMES="auditorias"

usuario() {
  case "$1" in
    eze) echo "ezegarcia-crypto" ;;
    juanpedro|juan-pedro) echo "juanpeportas" ;;
    rodrigo) echo "rportas-pixel" ;;
    los-tres) echo "ezegarcia-crypto,juanpeportas,rportas-pixel" ;;
    *) echo "Destinatario desconocido: $1 (usá eze, juanpedro, rodrigo o los-tres)" >&2; exit 1 ;;
  esac
}

crear() {
  local para="" urgencia="" linea="" titulo="" auditor="" reunion="" informe="" que="" porque="" verificacion=""
  while [ $# -gt 0 ]; do
    case "$1" in
      --para) para="$2" ;; --urgencia) urgencia="$2" ;; --linea) linea="$2" ;; --titulo) titulo="$2" ;;
      --auditor) auditor="$2" ;; --reunion) reunion="$2" ;; --informe) informe="$2" ;;
      --que) que="$2" ;; --porque) porque="$2" ;; --verificacion) verificacion="$2" ;;
      *) echo "Opción desconocida: $1" >&2; exit 1 ;;
    esac
    shift 2
  done
  for v in para urgencia linea titulo auditor reunion que porque verificacion; do
    [ -n "${!v}" ] || { echo "Falta --$v" >&2; exit 1; }
  done

  local etiqueta_urgencia texto_urgencia
  case "$urgencia" in
    hoy) etiqueta_urgencia="urgencia: hoy"; texto_urgencia="🔴 Hoy" ;;
    semana) etiqueta_urgencia="urgencia: esta semana"; texto_urgencia="🟡 Esta semana" ;;
    *) echo "Urgencia desconocida: $urgencia (usá hoy o semana)" >&2; exit 1 ;;
  esac

  local asignados; asignados="$(usuario "$para")"
  local titulo_completo="[Auditoría] $titulo"
  local etiquetas="pedido-auditoria,$etiqueta_urgencia,linea: $linea"
  [ "$para" = "los-tres" ] && etiquetas="$etiquetas,decision-socios"

  local link_informe="(todavía sin informe)"
  [ -n "$informe" ] && link_informe="https://github.com/$REPO/blob/$RAMA_INFORMES/$informe"

  # ¿Ya hay un pedido abierto con el mismo título? Entonces se comenta, no se duplica.
  # Se lee directo de la API (no del buscador de GitHub, que se actualiza con atraso y no ve lo recién creado).
  local existente
  existente="$(TITULO="$titulo_completo" gh api --paginate "repos/$REPO/issues?labels=pedido-auditoria&state=open&per_page=100" \
    --jq '.[] | select(.pull_request == null) | select(.title == env.TITULO) | .number' | head -1)"
  if [ -n "$existente" ]; then
    gh issue comment "$existente" -R "$REPO" --body "Sigue pendiente en la reunión $reunion ($auditor). Urgencia: $texto_urgencia. Informe: $link_informe"
    echo "Ya existía: comentado el issue #$existente"
    return
  fi

  local cuerpo; cuerpo="$(mktemp)"
  cat > "$cuerpo" <<EOF
**Pedido de:** $auditor · reunión $reunion
**Urgencia:** $texto_urgencia
**Línea:** $linea · [checklist](https://github.com/$REPO/blob/$RAMA_INFORMES/equipo/auditorias/checklist.md)
**Informe:** $link_informe

### Qué hay que hacer
$que

### Por qué
$porque

### Cómo sabemos que quedó hecho
$verificacion

---
**Cómo responder**
- Si lo hiciste: comentá qué hiciste y cerrá el issue. **Nunca pegues contraseñas, claves ni códigos.**
- Si no te toca o no corresponde: comentalo y dejalo abierto; la próxima reunión lo reasigna.
- La reunión siguiente comprueba lo que se cerró. Si no lo puede comprobar, lo comenta acá.

_Pedido generado por el equipo de agentes de auditoría de BrandIA (rama \`$RAMA_INFORMES\`)._
EOF
  gh issue create -R "$REPO" --title "$titulo_completo" --body-file "$cuerpo" --assignee "$asignados" --label "$etiquetas"
  rm -f "$cuerpo"
}

ultimo_comentario() {
  gh api "repos/$REPO/issues/$1/comments?per_page=100" \
    --jq 'if length > 0 then "  Último comentario (\(.[-1].user.login)): \(.[-1].body | gsub("\n"; " ") | .[0:400])" else "  Sin comentarios" end'
}

listar() {
  local desde="${1:-}"
  echo "## Pedidos abiertos"
  local n
  for n in $(gh api --paginate "repos/$REPO/issues?labels=pedido-auditoria&state=open&per_page=100" --jq '.[] | select(.pull_request == null) | .number'); do
    gh api "repos/$REPO/issues/$n" \
      --jq '"- #\(.number) \(.title) · para: \([.assignees[].login] | join(", ")) · \([.labels[].name | select(startswith("urgencia") or startswith("linea"))] | join(", ")) · desde \(.created_at[0:10])"'
    ultimo_comentario "$n"
  done
  if [ -n "$desde" ]; then
    echo
    echo "## Pedidos cerrados desde $desde"
    for n in $(DESDE="$desde" gh api --paginate "repos/$REPO/issues?labels=pedido-auditoria&state=closed&since=${desde}T00:00:00Z&per_page=100" \
        --jq '.[] | select(.pull_request == null) | select(.closed_at >= env.DESDE) | .number'); do
      gh api "repos/$REPO/issues/$n" --jq '"- #\(.number) \(.title) · para: \([.assignees[].login] | join(", ")) · cerró el \(.closed_at[0:10]) (\(.state_reason // "completed"))"'
      ultimo_comentario "$n"
    done
  fi
}

case "${1:-}" in
  crear) shift; crear "$@" ;;
  listar) shift; listar "$@" ;;
  *) echo "Uso: $0 crear ... | $0 listar [AAAA-MM-DD]" >&2; exit 1 ;;
esac
