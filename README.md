# Candy Linux — Web Oficial + Panel de Estadísticas

Web oficial de **Candy Linux** construida en **Next.js (React)** con **Framer Motion** (animaciones a 60fps, scroll parallax, tarjetas interactivas y transiciones suaves) y panel privado de analíticas y enlaces de descarga.

## 1. Ejecutar en local

```bash
npm install
npm run dev
```

Abre:
- Web principal: `http://localhost:3000`
- Panel privado de estadísticas: `http://localhost:3000/panel` (palabra de acceso: `CandyOG`)

## 2. Dónde colocar las imágenes y videos

Cuando tengas los archivos multimedia listos, solo colócalos dentro de la carpeta `public/` con estos nombres exactos y aparecerán automáticamente en la web:

- `public/p1.jpg` (captura KDE Plasma / poster de `v1.mp4`)
- `public/p2.jpg` (captura GNOME / poster de `v2.mp4`)
- `public/p3.jpg` (poster de `v3.mp4`)
- `public/xfce.jpg` (captura Xfce)
- `public/cosmic.jpg` (captura COSMIC)
- `public/v1.mp4` (video KDE Plasma)
- `public/v2.mp4` (video GNOME)
- `public/v3.mp4` (video escritorio personalizado)

## 3. Cómo publicar la ISO de 1.4 GB (sin romper límites de Vercel)

El archivo `.gitignore` ya excluye `*.iso` para que Git/Vercel no intenten subir el archivo de 1.4 GB.

1. **Genera el SHA-256** en PowerShell:
   ```powershell
   Get-FileHash .\tu-archivo.iso -Algorithm SHA256
   ```
2. **Sube la ISO (1.4 GB)** a **GitHub Releases** (soporta hasta 2 GB gratis y rápido), **Cloudflare R2** o **SourceForge**.
3. Entra a **`/panel`** con la palabra **`CandyOG`** y pega los enlaces (`Direct`, `SourceForge`, `Magnet`, `Torrent`, `Checksum`, `Signature`) y el SHA-256.
4. Cada descarga pasará automáticamente por `/api/dl/<opcion>` para registrarse en las estadísticas y redirigir sin gastar ancho de banda en Vercel.

## 4. Desplegar en Vercel

1. Sube este proyecto a un repositorio en GitHub e impórtalo en **Vercel**.
2. En **Vercel → Storage / Marketplace**, agrega **Upstash Redis** (tier gratuito) y conéctalo al proyecto — esto crea automáticamente `UPSTASH_REDIS_REST_URL` y `UPSTASH_REDIS_REST_TOKEN` para guardar las estadísticas y los enlaces de forma persistente.
3. En **Vercel → Settings → Environment Variables**, agrega:
   - `ADMIN_PASSWORD` = `CandyOG` (o cámbiala cuando quieras)
   - `SESSION_SECRET` = cualquier texto largo aleatorio
4. Cuando quieras conectar tu dominio del **GitHub Student Developer Pack**, añádelo en **Vercel → Settings → Domains**.
