

const TsconfigPathsPlugin = require('tsconfig-paths-webpack-plugin');

const nextConfig = {
  allowedDevOrigins: ['127.0.0.1'],
  typescript: {
    ignoreBuildErrors: true,
  },
  webpack: (config) => {
    config.resolve.plugins = config.resolve.plugins || [];
    config.resolve.plugins.push(new TsconfigPathsPlugin({
      configFile: './tsconfig.json',
    }));
    return config;
  },
};

module.exports = nextConfig;
