// Used by the editor and player builds; see scripts/mathlive-script-url-loader.js.
module.exports = {
  module: {
    rules: [
      {
        test: /[\\/]node_modules[\\/]mathlive[\\/]mathlive(\.min)?\.m?js$/,
        loader: `${__dirname}/scripts/mathlive-script-url-loader.js`,
        enforce: 'pre'
      }
    ]
  }
};
