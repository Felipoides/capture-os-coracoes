# Capture os Corações ❤️

Mini-jogo de reflexos feito por Matheus para Mary. Corações caem pela tela e o objetivo é tocá-los antes que escapem, acumulando pontos e combos até atingir a meta e desbloquear uma mensagem especial.

---

## Estrutura do projeto

```
site da mary de capturar corações/
├── index.html          # Estrutura HTML da página
├── style.css           # Todos os estilos, temas e animações
├── script.js           # Lógica do jogo (estado, spawn, pontuação, eventos)
├── c418 - subwoofer lullaby (slowed + rain) - zeekaybee.mp3
└── README.md
```

---

## Como jogar

1. Abra o `index.html` em qualquer navegador moderno (não precisa de servidor).
2. Os corações começam a cair automaticamente.
3. **Clique ou toque** em cada coração antes que ele saia da tela.
4. Acerte em sequência rápida (menos de 1,2 s entre cliques) para aumentar o **multiplicador de combo**.
5. Alcance a pontuação-alvo do modo escolhido para ver a mensagem surpresa.

---

## Tipos de coração

| Emoji | Pontos base | Efeito especial            |
|-------|-------------|----------------------------|
| ❤️    | 1           | —                          |
| 💛    | 2           | —                          |
| 💎    | 5           | Também incrementa o combo  |

O ganho real é `pontos_base × multiplicador_atual` (arredondado).

---

## Modos de dificuldade

| Modo     | Intervalo de spawn | Velocidade de queda | Meta  |
|----------|--------------------|---------------------|-------|
| Calminho | 900 ms             | 5 – 7,2 s           | 20 pts|
| Médio    | 650 ms             | 4,2 – 6 s           | 30 pts|
| Insano   | 520 ms             | 3,3 – 5 s           | 50 pts|

Trocar o modo reinicia a partida automaticamente.

---

## Sistema de combo

- Cada acerto dentro de **1,2 segundos** do anterior incrementa o streak.
- Multiplicador: `min(3,5 ; 1 + streak × 0,15)`.
- Capturar um 💎 adiciona +0,3 ao multiplicador atual.
- Deixar um coração escapar zera o streak e volta o multiplicador para ×1.

---

## Funcionalidades extras

- **Tema claro / noite** — salvo no `localStorage`.
- **Pausar / Retomar** — congela animações e cronômetro, retomando do ponto exato.
- **Mutar música** — a trilha (Subwoofer Lullaby slowed) pode ser silenciada a qualquer momento.
- **Recorde** — o maior placar já atingido fica salvo no `localStorage` e persiste entre sessões.
- **Partículas** — ao capturar um coração, mini-corações explodem na posição do clique.
- **Responsivo** — funciona em celular (touch) e desktop, com layout adaptado para telas pequenas.

---

## Tecnologias

- HTML5 / CSS3 (variáveis CSS, Grid, animações `@keyframes`, `backdrop-filter`)
- JavaScript puro (sem frameworks ou bibliotecas externas)
- Google Fonts: **Manrope** + **Playfair Display**
- `localStorage` para persistência de tema e recorde
- `requestAnimationFrame` para o cronômetro suave
- Pointer Events API para compatibilidade touch/mouse

---

## Personalização rápida

| O que mudar            | Onde                          |
|------------------------|-------------------------------|
| Frases da tela final   | Array `frases` em `script.js` |
| Metas e velocidades    | Objeto `modos` em `script.js` |
| Cores principais       | Variáveis `:root` em `style.css` |
| Música de fundo        | Tag `<audio>` em `index.html` |
| Limite de corações na tela | Constante `MAX_CORACOES` em `script.js` |
