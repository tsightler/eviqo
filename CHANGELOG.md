# Changelog

## [Unreleased]

### Fixed
- Fixed startup failing while a charger is actively charging: live widget updates pushed by the cloud could arrive between a request and its reply and were mistaken for the reply ("Invalid device query response", "Cannot read properties of undefined (reading 'widgets')"). Request/response exchanges now skip widget updates (still dispatching them as `widgetUpdate` events) and keep waiting for the real reply
- Fixed fatal crash when service outage returns invalid device query response without `docs` property
- Fixed connection storm during outages - prevented hundreds of parallel reconnection attempts
- Fixed memory leaks from WebSocket event listeners not being cleaned up during reconnection
- Fixed addon exiting on errors instead of recovering via reconnection logic
- Added exponential backoff for reconnection attempts (30s → 60s → 120s → 240s → 300s max)
- Added proper WebSocket cleanup with new `disconnect()` method
- Added global uncaught exception and unhandled rejection handlers to prevent process crashes
- Increased WebSocket max listeners to 20 to handle reconnection scenarios without warnings

### Changed
- Startup failures now trigger reconnection instead of exiting the process
- Gateway stays running during failures and automatically recovers when service is restored

## [1.1.0] - 2026-01-24

### Fixed
- Fixed session entity reset values to use proper formatting (duration: 00:00:00, cost: 0.00, power: 0)

## [1.0.9] - 2026-01-24

### Fixed
- Fixed session entities (duration, power, cost) not resetting to zero when charging starts

## [1.0.8] - 2026-01-24

### Fixed
- Reset session data when charging starts

## [1.0.7] - 2026-01-24

### Fixed
- Fixed critical memory leak in websocket listener that accumulated handlers over time
- Fixed websocket connection not being detected when closed unexpectedly
- Added connection state monitoring to trigger reconnection when websocket closes
- Added proper cleanup of old event listeners during reconnection

## [1.0.6] - 2026-01-10

### Added
- Periodic websocket reconnection to prevent auth timeout (default: 24 hours)
- New `EVIQO_WS_RECONNECT_INTERVAL` environment variable to configure reconnect interval

### Fixed
- Fixed issue where updates would stop after a few days due to websocket auth expiration

## [1.0.5] - 2025-01-03

### Changed
- Session entities now only publish during active charging sessions
- Added logo to README and icons for Home Assistant addon

### Added
- Automated version release script

## [1.0.4] - 2025-01-02

### Changed
- Reduced log verbosity by downgrading frequent logs to debug level
- Set Amperage sensor display precision to 1 decimal place

## [1.0.3] - 2025-01-01

### Added
- Optimistic state updates for charging switch (immediate UI feedback)

### Fixed
- Fixed charging command sequences and added proper delays

## [1.0.2] - 2024-12-30

### Fixed
- Fixed container shutdown handling
- Added s6-overlay finish script for proper shutdown handling

## [1.0.1] - 2024-12-29

### Changed
- Upgraded to Node.js 22 (jod-alpine)

### Fixed
- Fixed Docker build using multi-stage build for TypeScript compilation
- Fixed ARM builds by running builder stage natively with --platform=$BUILDPLATFORM
- Fixed manifest creation using buildx imagetools instead of docker manifest

## [1.0.0] - 2024-12-28

### Added
- Initial release
- Eviqo EV charger to MQTT bridge
- Home Assistant auto-discovery support
- Sensors: Status, Voltage, Power, Amperage, Session Duration, Session Power, Session Cost
- Controls: Charging switch, Current Limit slider
- Docker container support
- Home Assistant Add-on support
- MQTT auto-discovery from Home Assistant Mosquitto broker
