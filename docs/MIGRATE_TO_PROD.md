# Payload CMS (v3.x) — Migrate DB + Media Between Docker Servers (via SSH)

This guide documents the commands used to move **all database content (Postgres)**
and **all uploaded media files (Docker volume)** from the **test server** to the
**production server**.

---

## Placeholders

Replace these before running:

- `<PAYLOAD_CONTAINER>`: Payload app container name (e.g. `project-payload`)
- `<POSTGRES_CONTAINER>`: Postgres container name (e.g. `project-postgres`)
- `<MEDIA_VOLUME>`: Docker volume name where uploads are stored
  (e.g. `project_media_uploads`)
- `<DB_USER>`: Postgres user
- `<DB_NAME>`: Postgres database name

Local files created on your machine:

- `db.dump` — Postgres dump in custom format
- `media.tgz` — gzipped tar archive of the media volume

---

## 1) Export the Postgres database dump from TEST to LOCAL

Streams a `pg_dump` from the test server's Postgres container to a local file in
**custom format** (`-Fc`).

Run on your **local machine**:

```bash
ssh -p 2225 bohdan@test01.lux-medien.com \
  "docker exec -i <POSTGRES_CONTAINER> pg_dump -U <DB_USER> -d <DB_NAME> -Fc" \
  > db.dump
```

---

## 2) Export the media uploads volume from TEST to LOCAL

Creates a tar.gz archive of the Docker volume contents and saves it locally.

Run on your **local machine**:

```bash
ssh -p 2225 bohdan@test01.lux-medien.com \
  "docker run --rm -v <MEDIA_VOLUME>:/data alpine sh -c 'tar -czf - -C /data .'" \
  > media.tgz
```

Optional validation on your local machine:

```bash
gzip -t media.tgz
```

---

## 3) Import media uploads from LOCAL to PROD (overwrite prod media)

Streams `media.tgz` to prod, clears the target volume, then extracts.

**Important:** `docker run` uses `-i` so stdin from the pipe is actually read inside the container.

Run on your **local machine**:

```bash
cat media.tgz | ssh -p 2225 bohdan@lux08.lux-medien.com \
  "docker run -i --rm -v <MEDIA_VOLUME>:/data alpine sh -c \
   'rm -rf /data/* && tar -xzf - -C /data'"
```

---

## 4) Restore the Postgres dump from LOCAL to PROD

Streams `db.dump` into `pg_restore` running inside the prod Postgres container.

Run on your **local machine**:

```bash
cat db.dump | ssh -p 2225 bohdan@lux08.lux-medien.com \
  "docker exec -i <POSTGRES_CONTAINER> pg_restore -U <DB_USER> -d <DB_NAME>"
```

**Note:** This restores into the existing database. If the target DB already has objects
that conflict, you may need to drop/clean first (project-specific decision).

---

## 5) Start the Payload container on PROD

Run on your **local machine**:

```bash
ssh -p 2225 bohdan@lux08.lux-medien.com "docker start <PAYLOAD_CONTAINER>"
```

---

## Quick project checklist

- [ ] Confirm `<MEDIA_VOLUME>` on prod matches the volume used by the Payload container for uploads
- [ ] Confirm `<DB_USER>` and `<DB_NAME>` are correct on both test and prod
- [ ] Consider stopping the Payload container before restore to avoid writes during migration
