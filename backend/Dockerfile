# Multi-stage production build for LiveStock NK Core Engine (Rust)
FROM rust:1.80-alpine AS builder

WORKDIR /usr/src/livestock-backend
RUN apk add --no-cache musl-dev

COPY Cargo.toml ./
# Build dummy target to cache dependencies
RUN mkdir src && echo "fn main() {}" > src/main.rs && cargo build --release && rm -rf src

COPY src ./src
RUN touch src/main.rs && cargo build --release

# Production slim runtime
FROM alpine:3.20 AS runner
WORKDIR /app
RUN apk add --no-cache ca-certificates tzdata

COPY --from=builder /usr/src/livestock-backend/target/release/livestock-backend-rust /app/livestock-backend

EXPOSE 8080
ENV RUST_LOG=info
CMD ["/app/livestock-backend"]
