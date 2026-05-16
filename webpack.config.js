const path = require("path");
const HtmlWebpackPlugin = require("html-webpack-plugin");
const { CleanWebpackPlugin } = require("clean-webpack-plugin");

module.exports = {
  mode: "production",
  devtool: "source-map",
  entry: {
    popup: path.resolve(__dirname, "src/popup.tsx"),
    options: path.resolve(__dirname, "src/options.tsx"),
    newtab: path.resolve(__dirname, "src/newtab.tsx")
  },
  output: {
    path: path.resolve(__dirname, "dist"),
    filename: "[name].js"
  },
  resolve: {
    extensions: [".tsx", ".ts", ".js"]
  },
  module: {
    rules: [
      {
        test: /\.tsx?$/,
        use: "ts-loader",
        exclude: /node_modules/
      },
      {
        enforce: "pre",
        test: /\.js$/,
        loader: "source-map-loader"
      },
      {
        test: /\.css$/i,
        use: ["style-loader", "css-loader"]
      }
    ]
  },
  plugins: [
    new CleanWebpackPlugin(),
    new HtmlWebpackPlugin({
      filename: "popup.html",
      template: "popup.html",
      chunks: ["popup"],
      inject: "body"
    }),
    new HtmlWebpackPlugin({
      filename: "options.html",
      template: "options.html",
      chunks: ["options"],
      inject: "body"
    }),
    new HtmlWebpackPlugin({
      filename: "newtab.html",
      template: "newtab.html",
      chunks: ["newtab"],
      inject: "body"
    })
  ]
};