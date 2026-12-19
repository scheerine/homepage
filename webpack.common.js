const path = require('path');
const { CleanWebpackPlugin } = require('clean-webpack-plugin');

const typeScriptConfig = {
  entry: {
    'navigation': path.resolve(__dirname, 'static/ts/navigation.ts'),
    'blume': path.resolve(__dirname, 'static/ts/blume.ts'),
    'hook': path.resolve(__dirname, 'static/ts/hook.ts'),
    'book': path.resolve(__dirname, 'static/ts/book.ts'),
  },

  output: {
    path: path.resolve(__dirname, 'static/js/'),
    filename: '[name].min.js'
  },

  plugins: [
    new CleanWebpackPlugin(),
  ],

  resolve: {
    extensions: [
      '.ts',
      '.js'
    ],
  },

  module: {
    rules: [
      {
        test: /\.tsx?/,
        use: 'ts-loader',
        exclude: /node_modules/,
      },
    ],
  },
};

const MiniCssExtractPlugin = require("mini-css-extract-plugin");
const sassConfig = {
  entry: {
    'base':
      path.resolve(__dirname, 'static/scss/base.scss'),
    'fonts':
      path.resolve(__dirname, 'static/scss/fonts.scss'),
    'navigation':
      path.resolve(__dirname, 'static/scss/navigation.scss'),
    'blog':
      path.resolve(__dirname, 'static/scss/blog.scss'),
    'blume':
      path.resolve(__dirname, 'static/scss/blume.scss'),
    'book':
      path.resolve(__dirname, 'static/scss/book.scss'),
    'ink':
      path.resolve(__dirname, 'static/scss/ink.scss'),
  },

  output: {
    path: path.resolve(__dirname, 'static/css/'),
    filename: '[name].js'
  },

  plugins: [
    new CleanWebpackPlugin(),
  ],

  module: {
    rules: [
      {
        test: /\.s[ac]ss$/,
        use: [
          MiniCssExtractPlugin.loader,
          {
            loader: 'css-loader',
            options: {
              url: false,
              sourceMap: true,
            },
          },
          'sass-loader',
          'postcss-loader',
        ],
      },
    ],
  },

  plugins: [
    new MiniCssExtractPlugin({
      filename: "[name].min.css",
      chunkFilename: "[id].min.css",
    }),
  ],
};


module.exports = {
  typeScriptConfig: typeScriptConfig,
  sassConfig: sassConfig
};
