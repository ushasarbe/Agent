# BPMS REST API WebServer

## Preparing for pkg

For reference see [QEMU](https://wiki.debian.org/QemuUserEmulation)

```shell
sudo apt install binfmt-support qemu-user-static dpkg-cross
sudo update-binfmts --package qemu-user-static --remove qemu-aarch64 /usr/bin/qemu-aarch64-static
sudo update-binfmts \
--package qemu-user-static \
--install qemu-aarch64 /usr/bin/qemu-aarch64-static \
--magic '\x7f\x45\x4c\x46\x02\x01\x01\x00\x00\x00\x00\x00\x00\x00\x00\x00\x02\x00\xb7\x00' \
--mask '\xff\xff\xff\xff\xff\xff\xff\x00\xff\xff\xff\xff\xff\xff\xff\xff\xfe\xff\xff\xff' \
--offset 0 \
--credential yes \
--fix-binary yes
```

Edit file `/etc/qemu-binfmt.conf` to point to sysroot

```shell
EXTRA_OPTS="-L/usr/aarch64-linux-gnu"
```
