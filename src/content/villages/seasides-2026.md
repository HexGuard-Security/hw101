---
title: Hardware Hacking Village at Seasides 2026
conference: Seasides
year: 2026
start: 2026-02-19
end: 2026-02-21
city: Goa
venue: International Centre Goa, Dona Paula
headline: Eight lights and a hidden challenge
summary: Visitors built a working Roulette badge, then tried to discover what else it could do. The Hardware Track filled Friday, with a CTF and GeoGuessr tournament on Saturday.
artwork: roulette
activities:
  - name: Soldering Village
    when: 19–20 February
    text: Volunteers helped first-time builders assemble a badge, check the solder joints and bring the lights to life.
  - name: Badge challenge
    when: 19–20 February
    text: A working badge was the starting point. Players had until Friday to investigate the puzzle in its hardware and firmware and submit a solution.
  - name: Hardware Track
    when: 20 February
    text: Friday’s programme covered embedded devices, industrial systems, firmware analysis, satellites and radio.
  - name: CTF Challenge
    when: 21 February
    text: The capture-the-flag competition mixed hardware, reverse engineering and web puzzles on a live scoreboard.
  - name: GeoGuessr tournament
    when: 21 February
    text: Up to 100 players could enter the location challenge. Their task was to work out where an image was taken from the clues in the scene.
  - name: Daily swag drop
    when: All three days
    text: Each morning brought a different selection of stickers, limited-run shirts and other giveaways.
crew: ["Adlin Seedon D'Souza", Sanju Patil, Mohd. Arif, Fazalu, Abhinav, Minhaj, Muhsin, Rageet, Kiran Gupta, Kartheek, Chanchal Kalnarayan]
sources:
  - { label: "Rahul Thareja’s Roulette badge", href: "https://github.com/c1ph3r-fsocitey/Seasides-Roulette-2026-Badge" }
  - { label: "HW101 event programme", href: "https://github.com/HexGuard-Security/hw101/blob/0d796d2daefaf0a8021dd4148b152f3f160a005c/index.html#L1075-L1114" }
---

## Inside the Roulette badge

Eight lights, one tiny controller. Rahul Thareja designed the badge around an ATtiny85. To control all eight LEDs with so few pins, he added a second chip that remembers which lights should be on.

That chip, a 74HC595 shift register, lets the controller send the pattern one bit at a time. Once the pattern is ready, the lights change together.

In his project notes, Rahul reports that more than 300 people assembled the badge at Seasides.
