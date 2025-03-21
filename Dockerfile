FROM node:22-alpine

# Install build tools
RUN apk add --no-cache python3 make g++

# Create work directory
WORKDIR /express

# Copy app source code
COPY . .

# Install dependencies and build the app
RUN yarn install --frozen-lockfile \
  && yarn run build

# Expose the application port
EXPOSE 3000

# Set default NODE_ENV to production
ENV NODE_ENV production

# Start the application
ENTRYPOINT ["yarn", "start"]
