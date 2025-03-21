# BPMS REST API WebServer

## Config

The bpms-webserver application requires a config file.
See [default-config.json](config/default-config.json) for example.

Run `yarn run init-config` to locally init `config/bpms-webserver.json`

## Target application

### Pacakge target applicaiton

> Make sure to follow [Preparing Host](#preparing-host) if there are any errors

```shell
yarn --frozen-lockfile install
yarn run repack
```

Resulting target files will be stored in `dist/`.

### Manual install on target

Copy the contents of `dist/` as is to the target.

Folder structure on **Target** should look as follows:

```shell
.
├── bpms-webserver
└── prebuilds
    └── linux-arm64
        └── node.napi.glibc.node
```

## Testing

As most of the NCC to BPMS interactions are through a API based protocol (RestAPI).
We have few GET request and few POST request as per our recent requirement.

### GET API

1. REST API for each element (bpms, satfe and bbufe) have a GET /status API which should get a status JSON from each
   element over ZMQ and just return it for now. So user needs to hit this url

   ```http
   ### Status GET All Status
   GET http://localhost:3000/api/v1/status
   ```

   without any request payload(means no any additional data needs to be provided to hit the URL)

   Hitting the above get URL will simply return the user a json response that means user got connected to all the module
   (i.e `satfe`, `bbufe`,`bpms`).

2. Similarly we have one more GET API for establishing the connection with individual module at a time.

   ```http
   GET http://localhost:3000/api/v1/status/satfe
   ```

   User needs to hit the above url in case he/she wants to get connected to satfe and if he/she wants to get connected
   with bbufe so user needs to replace satfe with bbufe to get connected to the module.
   Same is applicable for bpms manager as well.

   In this case also no any additional data needs to be provided to hit the URL.

### POST API

AS per the document BPMS - ICD Rev 0.3 - WIP.docx added RestAPI support for contacts and beams configuration.
So created POST API for contact descriptor, contact status, beam descriptor and beam status.

## Preparing Host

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

## Swagger

Accesiable while the server is running at `<server url>/docs`.

Swagger JSON definition is reachable:

- Server when running at `<server url>/docs.json`
- Local at `build/swagger.json`

### Generate markdown for confluence

TODO

```shell

```
