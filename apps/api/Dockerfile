FROM mcr.microsoft.com/playwright:v1.49.1-noble

WORKDIR /app

COPY package.json tsconfig.base.json ./
COPY packages ./packages
COPY apps/api ./apps/api

RUN npm install --workspaces --include-workspace-root
RUN npm run build --workspace=@altervue/shared
RUN npm run build --workspace=@altervue/accessibility-engine
RUN npm run build --workspace=@altervue/api

EXPOSE 4000
CMD ["npm", "run", "start", "--workspace=@altervue/api"]
