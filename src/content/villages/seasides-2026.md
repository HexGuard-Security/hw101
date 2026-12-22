---
title: Hardware Hacking Village at Seasides 2026
conference: Seasides
year: 2026
start: 2026-02-19
end: 2026-02-21
city: Goa
venue: International Centre Goa, Dona Paula
headline: Roulette badge and CTF
summary: Participants soldered the Roulette badge and tackled its eight challenge levels. The programme also included hardware talks, a CTF and a GeoGuessr tournament.
artwork: portrait
activities:
  - name: Soldering Village
    when: 19–20 February
    text: Volunteers helped participants solder the badge and test its eight LEDs.
  - name: Badge challenge
    when: 19–20 February
    text: Players examined the badge hardware and firmware and submitted solutions by Friday.
  - name: Hardware Track
    when: 20 February
    text: Talks covered embedded devices, industrial systems, firmware analysis, satellites and radio.
  - name: CTF Challenge
    when: 21 February
    text: Teams competed in hardware, reverse engineering and web challenges.
  - name: GeoGuessr tournament
    when: 21 February
    text: Players identified locations from visual clues. Entry was limited to 100 players.
  - name: Daily swag drop
    when: All three days
    text: Stickers, limited-run shirts and other giveaways were available each morning.
galleryCredit: Roulette badge photos from Rahul Thareja’s Tindie listing.
gallery:
  - { src: /images/villages/2026-roulette-lit.webp, alt: "A hand holding the Seasides Goa 2026 Roulette badge with three blue LEDs lit" }
  - { src: /images/villages/2026-roulette-pcb.webp, alt: "Bare circular circuit board with a skull at the centre and numbered spaces around the rim" }
  - { src: /images/villages/2026-roulette-components.webp, alt: "Push button, resistors and eight red and blue LEDs on the assembled badge" }
  - { src: /images/villages/2026-roulette-green.webp, alt: "An assembled Roulette badge with alternating red and green LEDs" }
links:
  - { label: "Soldering guide and stability fix · C1PH3R FSOCITEY", href: "https://www.youtube.com/watch?v=WI-bztF82Ww" }
  - { label: "Badge CTF walkthrough · 0x3xploit", href: "https://www.youtube.com/watch?v=ZQ3KkoV0kHc" }
  - { label: "Badge files and firmware on GitHub", href: "https://github.com/c1ph3r-fsocitey/Seasides-Roulette-2026-Badge" }
crew: ["Adlin Seedon D'Souza", Sanju Patil, Mohd. Arif, Fazalu, Abhinav, Minhaj, Muhsin, Rageet, Kiran Gupta, Kartheek, Chanchal Kalnarayan]
sources:
  - { label: "Badge photos on Tindie", href: "https://www.tindie.com/products/c1ph3r_fsocitey/seasides-goa-2026-roulette-badge-badgelife/" }
  - { label: "Rahul Thareja’s workshop photos", href: "https://c1ph3rfsocitey.com/media" }
  - { label: "HW101 event programme", href: "https://github.com/HexGuard-Security/hw101/blob/0d796d2daefaf0a8021dd4148b152f3f160a005c/index.html#L1075-L1114" }
---

## Inside the Roulette badge

Rahul Thareja designed the Roulette badge around an ATtiny85 microcontroller. A 74HC595 shift register lets it control all eight LEDs with just three pins.

According to Thareja, more than 300 participants assembled the badge at Seasides.
