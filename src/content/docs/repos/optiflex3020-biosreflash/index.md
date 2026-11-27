---
title: "Optiflex3020-BIOSReflash"
description: "A Possible Fix For Soft Reboot Error on Dell Optiplex 3020s"
editUrl: "https://github.com/wh1skeyy/Optiflex3020-BIOSReflash/edit/main/README.md"
sidebar: {"label":"Overview","order":0}
head: [{"tag":"meta","attrs":{"name":"repo","content":"Optiflex3020-BIOSReflash"}},{"tag":"meta","attrs":{"name":"group","content":"Hardware & firmware"}}]
prev: false
next: false
---

<p class="sr-only">Repository: Optiflex3020-BIOSReflash. Group: Hardware &amp; firmware.</p>

<div class="repo-facts not-content">
<dl>
<div class="fact"><dt>Group</dt><dd><a href="../../groups/hardware-and-firmware/">Hardware &amp; firmware</a></dd></div>
<div class="fact"><dt>Language</dt><dd>not detected</dd></div>
<div class="fact"><dt>License</dt><dd>none declared</dd></div>
<div class="fact"><dt>Stars</dt><dd>0</dd></div>
<div class="fact"><dt>Forks</dt><dd>0</dd></div>
<div class="fact"><dt>Last push</dt><dd><time datetime="2025-11-29T19:19:55Z">2025-11-29</time></dd></div>
<div class="fact"><dt>Links</dt><dd><a href="https://github.com/wh1skeyy/Optiflex3020-BIOSReflash">GitHub</a> · <a href="https://github.com/wh1skeyy/Optiflex3020-BIOSReflash/issues">Issues</a></dd></div>
</dl>
</div>

A Possible Fix For Soft Reboot Error on Dell Optiplex 3020s

## Prerequisites
- DIH81R Motherboard - Used on Dell Optiplex 3020s and 3020 SFFs
- CH314A USB Programmer 3.3V Modded
- Solder Station (Optional)

## The Issue
- On the particular Version A02 BIOS firmware of the Dell's DI81R Motherboard, there's a bug that makes the machine unable to perform soft reboot. This makes the PC goes black screen when restarting, and makes the BIOS upgrade process impossible (as the machine will have to restart to complete a BIOS upgrade)
- The solution performed in this case would be to flash in BIOS ver A10 in the BIOS MCU using a CH314A programmer.
- The chip in this case is the 8-pin MX25L6473E, located at the bottom of the RAM slots.

