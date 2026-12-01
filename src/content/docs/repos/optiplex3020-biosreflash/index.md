---
title: "Optiplex3020-BIOSReflash"
description: "A possible fix for the soft reboot / warm restart black-screen issue on Dell OptiPlex 3020 systems by reflashing BIOS A10."
editUrl: "https://github.com/wh1skeyy/Optiplex3020-BIOSReflash/edit/main/README.md"
sidebar: {"label":"Overview","order":0}
head: [{"tag":"meta","attrs":{"name":"repo","content":"Optiplex3020-BIOSReflash"}},{"tag":"meta","attrs":{"name":"group","content":"Hardware & firmware"}}]
prev: false
next: false
---

<p class="sr-only">Repository: Optiplex3020-BIOSReflash. Group: Hardware &amp; firmware.</p>

<div class="repo-facts not-content">
<dl>
<div class="fact"><dt>Group</dt><dd><a href="../../groups/hardware-and-firmware/">Hardware &amp; firmware</a></dd></div>
<div class="fact"><dt>Language</dt><dd>not detected</dd></div>
<div class="fact"><dt>License</dt><dd>none declared</dd></div>
<div class="fact"><dt>Stars</dt><dd>0</dd></div>
<div class="fact"><dt>Forks</dt><dd>0</dd></div>
<div class="fact"><dt>Last push</dt><dd><time datetime="2026-11-30T18:40:54Z">2026-11-30</time></dd></div>
<div class="fact"><dt>Links</dt><dd><a href="https://github.com/wh1skeyy/Optiplex3020-BIOSReflash">GitHub</a> · <a href="https://github.com/wh1skeyy/Optiplex3020-BIOSReflash/issues">Issues</a></dd></div>
</dl>
</div>

A possible fix for the soft reboot / warm restart black-screen issue on Dell OptiPlex 3020 systems with the DIH81R motherboard, by reflashing BIOS A10 directly to the SPI flash chip.

![Dell OptiPlex 3020 motherboard / BIOS chip area](https://raw.githubusercontent.com/wh1skeyy/Optiplex3020-BIOSReflash/main/Images/107746t550.jpg)

## The issue

On the affected Dell DIH81R motherboard (A02 BIOS), the machine can fail to complete a soft reboot. Symptoms include:

- Black screen when restarting.
- BIOS updates failing to complete, because the update process requires a restart.

## The fix

Flash BIOS version **A10** directly to the onboard SPI BIOS chip using a CH341A programmer.

The repository includes the BIOS image used for this fix:

- [`A10 - Dell OptiPlex 3020 MIH81R_Tigris N25Q064A.BIN`](https://github.com/wh1skeyy/Optiplex3020-BIOSReflash/blob/main/A10%20-%20Dell%20OptiPlex%203020%20MIH81R_Tigris%20N25Q064A.BIN)

## Prerequisites

- **Motherboard:** Dell DIH81R (used on Dell OptiPlex 3020 MT / SFF).
- **Programmer:** CH341A USB programmer, 3.3V-modded.
- **Tools:** Soldering station (optional, depending on clip/access).
- **Target chip:** 8-pin `MX25L6473E`, located at the bottom of the RAM slots.

## Procedure

1. **Power off and disconnect** the system completely.
2. **Locate the BIOS chip**: `MX25L6473E` (8-pin SPI flash), below the RAM slots on the DIH81R board.
3. **Connect the CH341A programmer** to the chip (clip or solder, as appropriate). Make sure the programmer is using **3.3V**.
4. **Back up the current BIOS** before writing anything.
5. **Flash the A10 image** from this repository.
6. **Verify** the written contents, reassemble, and test a soft reboot / BIOS behavior.

## Notes

- This is a hardware-level recovery procedure. Proceed only if you are comfortable with SPI flashing and board handling.
- Confirm your board model and chip before flashing. Do not flash an image intended for a different board/chip.
- Back up the original chip contents first so you can recover if needed.

