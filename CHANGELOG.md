# Changelog

## [2.8.0](https://github.com/ZenRows/zenrows-node-sdk/compare/v2.7.1...v2.8.0) (2026-12-16)


### Features

* **client:** read the credits billed for a call from the response body ([52dd179](https://github.com/ZenRows/zenrows-node-sdk/commit/52dd179f6973a221cdb4cdfe92a1d253ba3fffe5))

## [2.7.1](https://github.com/ZenRows/zenrows-node-sdk/compare/v2.7.0...v2.7.1) (2026-11-23)


### Bug Fixes

* **extract:** explain the 429 domain_rejection_limit answer from prepareDomain and type its members ([#68](https://github.com/ZenRows/zenrows-node-sdk/issues/68)) ([70801cb](https://github.com/ZenRows/zenrows-node-sdk/commit/70801cbb9eed097fd78539117f6285439f371a3c))

## [2.7.0](https://github.com/ZenRows/zenrows-node-sdk/compare/v2.6.0...v2.7.0) (2026-11-06)


### Behaviour Changes

* **client:** with retries set, a 429 and a 502 are now retried; post(), errors after sending, response timeouts, aborts and target-site statuses no longer are; waits follow Retry-After or full jitter; NaN or Infinity turns retries off ([e229734](https://github.com/ZenRows/zenrows-node-sdk/commit/e22973452da5d4f4adfc33c34bed29b9125720d6))


### Features

* **client:** opt-in retries following the shared retry policy, with Retry-After, full jitter and a 90 s budget; still off by default ([e229734](https://github.com/ZenRows/zenrows-node-sdk/commit/e22973452da5d4f4adfc33c34bed29b9125720d6))

## [2.6.0](https://github.com/ZenRows/zenrows-node-sdk/compare/v2.5.0...v2.6.0) (2026-10-30)


### Features

* **crawl:** get notified by webhook when a crawl starts, completes, stops or fails ([#63](https://github.com/ZenRows/zenrows-node-sdk/issues/63)) ([114f53a](https://github.com/ZenRows/zenrows-node-sdk/commit/114f53abdb64773582718870afe80cea218cd0a9))

## [2.5.0](https://github.com/ZenRows/zenrows-node-sdk/compare/v2.4.1...v2.5.0) (2026-10-20)


### Features

* **extract:** remove the autoparse fallback and add domain preparation ([#49](https://github.com/ZenRows/zenrows-node-sdk/issues/49)) ([0f0f8e3](https://github.com/ZenRows/zenrows-node-sdk/commit/0f0f8e34da6bd9cd3658f908aaa32f374db18b74))

## [2.4.1](https://github.com/ZenRows/zenrows-node-sdk/compare/v2.4.0...v2.4.1) (2026-10-20)


### Bug Fixes

* **batch:** match the Batch client to what the API returns and accepts ([#59](https://github.com/ZenRows/zenrows-node-sdk/issues/59)) ([5e13420](https://github.com/ZenRows/zenrows-node-sdk/commit/5e13420d816d1f689e9be02d176c0495752c1f81))

## [2.4.0](https://github.com/ZenRows/zenrows-node-sdk/compare/v2.3.0...v2.4.0) (2026-10-16)


### Features

* **crawl:** return each page as Markdown, and read the discovery strategies a crawl ran with ([#47](https://github.com/ZenRows/zenrows-node-sdk/issues/47)) ([ca10fd9](https://github.com/ZenRows/zenrows-node-sdk/commit/ca10fd93e042758e7bbe12bc6b8048e114a31f16))

Releases before 2.4.0 are on [GitHub Releases](https://github.com/ZenRows/zenrows-node-sdk/releases).
