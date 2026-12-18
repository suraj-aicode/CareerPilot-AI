const { join } = require("path")

if (process.env.RENDER && !process.env.PUPPETEER_CACHE_DIR) {
    module.exports = {
        cacheDirectory: join(__dirname, ".cache", "puppeteer"),
    }
} else {
    module.exports = {}
}
