# Zhihao Tang · Academic homepage

**Live site:** [t-zhihao.github.io](https://t-zhihao.github.io/)

**Academic CV:** [t-zhihao.github.io/cv.html](https://t-zhihao.github.io/cv.html)

A minimal academic homepage in English and Chinese, with research interests, selected publications, experience, education, and contact links. The page uses local assets and system fonts. Content remains readable without JavaScript; JavaScript adds language switching, publication filters, and BibTeX copying.

## 更新内容

1. 编辑 [`_data/homepage.json`](_data/homepage.json)：简介、研究方向、论文、经历和荣誉都维护在这里。
2. 在仓库根目录运行：

   ```sh
   npm run build:homepage
   npm run preview:homepage
   ```

3. 打开 `http://127.0.0.1:4321`，检查中英文、手机布局和论文链接。
4. 提交数据、生成的 `index.html` / `cv.html` 及相关改动，推送到 `master`。

构建及预览脚本仅使用 Node.js 内置模块，不需要安装 npm 依赖。GitHub Pages 不会自动运行 Node 构建脚本，因此修改数据后需要先重新生成 HTML。生成脚本也会维护旧主页、论文列表和简历入口的跳转。

每篇论文保存完整标题、作者顺序、正式会议或期刊、年份、可核实的外链和中英文简介。仅在出版记录明确支持时标注共同一作。缺少公开 PDF 或代码的论文不显示相应链接。BibTeX 根据同一份元数据生成。

### 照片与样式

- 肖像：[`assets/homepage/portrait.jpg`](assets/homepage/portrait.jpg)
- 样式：[`assets/homepage/site.css`](assets/homepage/site.css)
- 页面交互：[`assets/homepage/site.js`](assets/homepage/site.js)
- HTML 生成器：[`scripts/build-homepage.mjs`](scripts/build-homepage.mjs)

公开简历由相同数据生成，可在 `/cv.html` 切换语言、打印或保存为 PDF。原始申请表、证件、私人联系方式和未公开稿件不属于本站内容。

## GitHub Pages 发布

沿用现有 **Deploy from a branch → `master` → `/ (root)`** 配置及 GitHub 提供的 HTTPS 域名。首页是预生成的静态 HTML；原有 Jekyll 仍负责旧页面、兼容跳转和 sitemap。

| 原入口 | 当前入口 |
| --- | --- |
| `/about/`、`/about.html` | `/` |
| `/publications/` | `/#publications` |
| `/cv/`、`/resume` | `/cv.html` |
| `/cv-json/`、`/resume-json` | `/cv.html` |

本仓库最初基于 [Academic Pages](https://github.com/academicpages/academicpages.github.io)。原有主题文件和历史内容保留，新主页在 `assets/homepage/` 中使用独立样式。

<details>
<summary>Original Academic Pages template documentation</summary>

**Academic Pages is a GitHub Pages template for personal and professional portfolio-oriented websites.**

![Academic Pages template example](images/homepage.png "Academic Pages template example")

# Getting Started

1. Register a GitHub account if you don't have one and confirm your e-mail (required!)
1. Click the "Use this template" button in the top right.
1. On the "New repository" page, enter your public repository name as "[your GitHub username].github.io", which will also be your website's URL.
1. Set site-wide configuration and add your content.
1. Upload any files (like PDFs, .zip files, etc.) to the `files/` directory. They will appear at https://[your GitHub username].github.io/files/example.pdf.
1. Check status by going to the repository settings, in the "GitHub pages" section
1. (Optional) Use the Jupyter notebooks or python scripts in the `markdown_generator` folder to generate markdown files for publications and talks from a TSV file.

See more info at https://academicpages.github.io/

## Running locally

When you are initially working on your website, it is very useful to be able to preview the changes locally before pushing them to GitHub. To work locally you will need to:

1. Clone the repository and made updates as detailed above.

### Using a different IDE
1. Make sure you have ruby-dev, bundler, and nodejs installed
    
    On most Linux distribution and [Windows Subsystem Linux](https://learn.microsoft.com/en-us/windows/wsl/about) the command is:
    ```bash
    sudo apt install ruby-dev ruby-bundler nodejs
    ```
    If you see error `Unable to locate package ruby-bundler`, `Unable to locate package nodejs `, run the following:
    ```bash
    sudo apt update && sudo apt upgrade -y
    ```
    then try run `sudo apt install ruby-dev ruby-bundler nodejs` again.

    On MacOS the commands are:
    ```bash
    brew install ruby
    brew install node
    gem install bundler
    ```
1. Run `bundle install` to install ruby dependencies. If you get errors, delete Gemfile.lock and try again.

    If you see file permission error like `Fetching bundler-2.6.3.gem ERROR:  While executing gem (Gem::FilePermissionError) You don't have write permissions for the /var/lib/gems/3.2.0 directory.` or `Bundler::PermissionError: There was an error while trying to write to /usr/local/bin.`
    Install Gems Locally (Recommended):
    ```bash
    bundle config set --local path 'vendor/bundle'
    ```
    then try run `bundle install` again. If succeeded, you should see a folder called `vendor` and `.bundle`.

1. Run `jekyll serve -l -H localhost` to generate the HTML and serve it from `localhost:4000` the local server will automatically rebuild and refresh the pages on change.
    You may also try `bundle exec jekyll serve -l -H localhost` to ensure jekyll to use specific dependencies on your own local machine.

If you are running on Linux it may be necessary to install some additional dependencies prior to being able to run locally: `sudo apt install build-essential gcc make`

## Using Docker

Working from a different OS, or just want to avoid installing dependencies? You can use the provided `Dockerfile` to build a container that will run the site for you if you have [Docker](https://www.docker.com/) installed.

You can build and execute the container by running the following command in the repository:

```bash
chmod -R 777 .
docker compose up
```

You should now be able to access the website from `localhost:4000`.

### Using the DevContainer in VS Code

If you are using [Visual Studio Code](https://code.visualstudio.com/) you can use the [Dev Container](https://code.visualstudio.com/docs/devcontainers/containers) that comes with this Repository. Normally VS Code detects that a development coontainer configuration is available and asks you if you want to use the container. If this doesn't happen you can manually start the container by **F1->DevContainer: Reopen in Container**. This restarts your VS Code in the container and automatically hosts your academic page locally on http://localhost:4000. All changes will be updated live to that page after a few seconds.

# Maintenance

Bug reports and feature requests to the template should be [submitted via GitHub](https://github.com/academicpages/academicpages.github.io/issues/new/choose). For questions concerning how to style the template, please feel free to start a [new discussion on GitHub](https://github.com/academicpages/academicpages.github.io/discussions).

This repository was forked (then detached) by [Stuart Geiger](https://github.com/staeiou) from the [Minimal Mistakes Jekyll Theme](https://mmistakes.github.io/minimal-mistakes/), which is © 2016 Michael Rose and released under the MIT License (see LICENSE.md). It is currently being maintained by [Robert Zupko](https://github.com/rjzupkoii) and additional maintainers would be welcomed.

## Bugfixes and enhancements

If you have bugfixes and enhancements that you would like to submit as a pull request, you will need to [fork](https://docs.github.com/en/pull-requests/collaborating-with-pull-requests/working-with-forks/fork-a-repo) this repository as opposed to using it as a template. This will also allow you to [synchronize your copy](https://docs.github.com/en/pull-requests/collaborating-with-pull-requests/working-with-forks/syncing-a-fork) of template to your fork as well.

Unfortunately, one logistical issue with a template theme like Academic Pages that makes it a little tricky to get bug fixes and updates to the core theme. If you use this template and customize it, you will probably get merge conflicts if you attempt to synchronize. If you want to save your various .yml configuration files and markdown files, you can delete the repository and fork it again. Or you can manually patch.

---
<div align="center">
    
![pages-build-deployment](https://github.com/academicpages/academicpages.github.io/actions/workflows/pages/pages-build-deployment/badge.svg)
[![GitHub contributors](https://img.shields.io/github/contributors/academicpages/academicpages.github.io.svg)](https://github.com/academicpages/academicpages.github.io/graphs/contributors)
[![GitHub release](https://img.shields.io/github/v/release/academicpages/academicpages.github.io)](https://github.com/academicpages/academicpages.github.io/releases/latest)
[![GitHub license](https://img.shields.io/github/license/academicpages/academicpages.github.io?color=blue)](https://github.com/academicpages/academicpages.github.io/blob/master/LICENSE)

[![GitHub stars](https://img.shields.io/github/stars/academicpages/academicpages.github.io)](https://github.com/academicpages/academicpages.github.io)
[![GitHub forks](https://img.shields.io/github/forks/academicpages/academicpages.github.io)](https://github.com/academicpages/academicpages.github.io/fork)
</div>
</details>
