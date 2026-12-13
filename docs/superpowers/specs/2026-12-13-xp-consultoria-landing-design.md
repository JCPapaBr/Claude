# XP Consultoria — Landing page (design)

## Intent
XP Consultoria helps small and medium businesses (PMEs) in Brazil adopt AI
(WhatsApp attendants, automatic scheduling, process automation), implemented
securely and in compliance with LGPD. The owner leads the business (diagnosis,
strategy, governance/LGPD, 30+ years of experience); a technical partner does
the implementation under his direction. The site must win first contacts via
WhatsApp and look like a premium consultancy, not a template.

## Goals
- One-page site in Portuguese (pt-BR) that explains the offer in seconds.
- Every call to action opens WhatsApp: (11) 95995-3572 → `https://wa.me/5511959953572`.
- Premium look inspired by top consulting sites (clear hierarchy, generous
  whitespace, strong typography, subtle scroll animations).
- Works well on phones.

## Non-goals
- No forms, backend, blog or multi-page site.
- No prices (not defined yet).
- No hosting/domain setup in this step.

## Anti-goals
- No fake testimonials, client logos or invented numbers.
- No claim that the owner personally has technical AI experience; technical
  work is presented as "equipe técnica especializada".
- No generic "dark + glowing gradient" AI look; no images copied from other sites.

## Brand
- Colors "Grafite": dark graphite + amber accent.
- Font: IBM Plex Sans (Google Fonts).
- Logo: XP shield, redrawn as inline SVG.

## Sections
1. Header: logo, anchors, WhatsApp button.
2. Hero: "Inteligência Artificial para sua empresa — implantada com segurança e em conformidade com a LGPD" + WhatsApp CTA.
3. Trust strip: 30+ anos · Governança · LGPD · certificações (placeholders the owner fills in).
4. Problem → solution: unanswered customers, messy agenda, repetitive tasks.
5. Services: Atendimento WhatsApp com IA, Agenda automática, Automação de processos, Diagnóstico de IA + LGPD.
6. Como trabalhamos: Diagnóstico → Desenho → Implantação (equipe técnica) → Acompanhamento.
7. Por que a XP: owner leads and guarantees LGPD; specialized team implements.
8. FAQ (accordion).
9. Final CTA + footer.

## Approaches considered
1. Bring the prototype from the other project and adapt it. Rejected by the owner: wanted something more professional.
2. **Build from scratch here (chosen):** static HTML + CSS + minimal JS, no build step, easy to host for free later.
3. Site builder (Framer/Webflow): rejected; needs accounts and costs, and the code would not live in the repo.

## Left to the builder
Exact copy wording, icons (inline SVG), layout details and animations, within the rules above.
Certifications are placeholders marked for the owner to fill in.
