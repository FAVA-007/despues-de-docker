# -----------------------------------------------------------------
# FASE 1: Builder (Construcción)
# Usamos la imagen oficial de Node.js (estable y robusta)
# -----------------------------------------------------------------
FROM node:20-alpine AS builder

# Establece el directorio de trabajo
WORKDIR /app

# Copia e instala dependencias (pnpm ya está dentro de node_modules/.bin)
COPY package.json pnpm-lock.yaml ./
# Instalamos pnpm globalmente, pero SOLO para que esté disponible en el PATH durante el build.
RUN npm install -g pnpm && pnpm install --frozen-lockfile

# Copia el resto del código
COPY . .

# Ejecuta el build de Next.js
RUN pnpm run build

# -----------------------------------------------------------------
# FASE 2: Runner (Ejecución Final)
# -----------------------------------------------------------------
FROM node:20-alpine AS runner

WORKDIR /app

# Configuración de Next.js
ENV NODE_ENV production
ENV NEXT_TELEMETRY_DISABLED 1

# Copiamos los archivos esenciales de la aplicación
COPY --from=builder /app/.next ./.next
COPY --from=builder /app/node_modules ./node_modules
COPY --from=builder /app/package.json ./package.json
COPY --from=builder /app/public ./public
# Opcional: Si usas variables de entorno en tiempo de ejecución
# COPY --from=builder /app/.env.production ./.env.production

EXPOSE 3000

# CORRECCIÓN DEFINITIVA: Usamos 'npx' para ejecutar el script 'start'
# definido en package.json. Esto fuerza a Node.js a usar el ejecutable
# que está dentro de './node_modules/.bin/pnpm', lo cual es totalmente portátil.
CMD ["npx", "pnpm", "start"]
