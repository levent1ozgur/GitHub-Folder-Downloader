# GitHub Selective Download

A lightweight, browser-based web tool for selectively downloading files and folders from GitHub repositories without cloning the entire repository.

The tool lets you provide a GitHub folder URL, browse the repository's file tree, select the files or folders you need, and download the selection as a ZIP archive.

## Features

* **Selective Downloads** — Choose individual files or entire folders instead of downloading an entire repository
* **No Installation Required** — Runs entirely in your web browser
* **Optional GitHub Token Support** — Authenticate with a GitHub personal access token for higher API rate limits
* **Visual File Tree** — Browse repository contents through an expandable folder structure
* **Batch Selection** — Select all files, select none, or choose individual files and folders
* **ZIP Archive Generation** — Package selected files into a single ZIP archive directly in the browser
* **Rate Limit Monitoring** — View the current GitHub API rate limit and whether the request is authenticated
* **Client-Side Processing** — Repository browsing and ZIP generation are handled directly in the browser
* **Privacy Focused** — GitHub tokens are kept in browser memory and are not stored in local storage or sent to a third-party backend
* **Content Security Policy** — Uses a Content Security Policy to reduce the risk of unwanted script execution

## How It Works

The tool uses the GitHub API to retrieve the repository's file tree, then allows you to select the content you want.

The general workflow is:

1. Enter a GitHub folder URL.
2. The tool queries the GitHub API for the repository's file tree.
3. The available files and folders are displayed in an expandable tree.
4. Select the files or folders you want to download.
5. The tool retrieves the selected file contents from GitHub.
6. The selected files are packaged into a ZIP archive in your browser.
7. The ZIP file is downloaded to your device.

No repository is cloned locally and no server-side application is required.

## Usage

1. Open the tool in a modern web browser.

2. Navigate to the GitHub folder you want to download.

3. Copy the folder URL.

   Example:

   `https://github.com/user/repo/tree/branch/path/to/folder`

4. Paste the URL into the GitHub URL field.

5. Optionally enter a GitHub personal access token.

6. Click **Fetch Files**.

7. Browse the returned file tree.

8. Select the files and folders you want to download.

9. Click **Download Selected**.

10. The selected files will be packaged into a ZIP archive and downloaded.

## GitHub Token Support

A GitHub token is optional.

Without authentication, GitHub's API applies the standard unauthenticated rate limit. Adding a token provides a higher API rate limit for authenticated requests.

For public repositories, a fine-grained personal access token with no repository permissions is generally sufficient for API authentication.

### Using a GitHub Token

1. Open your GitHub account settings.
2. Navigate to **Developer settings → Personal access tokens**.
3. Create a fine-grained personal access token.
4. Grant only the minimum permissions required for your intended use.
5. Copy the token.
6. Paste it into the **Optional GitHub Token** field.

### Token Security

The token is handled entirely in the browser:

* It is entered directly by the user.
* It is stored only in JavaScript memory while the page is open.
* It is not saved to `localStorage`, cookies, or persistent browser storage.
* It is not included in download URLs.
* It is sent only as an `Authorization` header when making authenticated requests to `api.github.com`.
* It is cleared from memory when the page is refreshed or closed.

**Important:** Never commit a GitHub personal access token to this repository or any other public repository. Use a least-privilege token and revoke it immediately if you believe it has been exposed.

## Privacy

This application is designed to operate without a dedicated backend.

The application does not require users to create an account with the tool and does not send GitHub tokens to a third-party application server.

When a token is provided, the browser uses it to authenticate requests to GitHub's API. The token is not intentionally transmitted to any application-controlled server.

Repository data is retrieved directly from GitHub and processed in the browser.

## Supported Repository URLs

The tool is designed to work with GitHub folder URLs using the following format:

`https://github.com/{owner}/{repository}/tree/{branch}/{path}`

For example:

`https://github.com/user/repository/tree/main/src`

The URL must point to a folder within a GitHub repository.

## Public and Private Repositories

The GitHub API request used to retrieve the repository tree can be authenticated with a user-provided token.

The current file-download implementation retrieves file contents from GitHub's raw content service. As a result, the tool is primarily intended for **public repositories**.

Private repository support may require additional authentication handling for individual file downloads.

## Rate Limits

The application displays the current GitHub API rate limit after retrieving the repository tree.

The rate limit indicator shows:

* Remaining requests
* Total request limit
* Whether the request is authenticated or unauthenticated
* A warning when the remaining limit becomes low
* An error state when the rate limit is exhausted

GitHub controls API rate limits, so the exact limits and behaviour may change independently of this application.

## Security Considerations

The application is designed to minimise unnecessary handling of credentials:

* No GitHub token is hardcoded in the source code.
* Tokens are kept in memory rather than persistent browser storage.
* Authentication credentials are sent to GitHub's API through the standard `Authorization` header.
* File downloads do not append GitHub tokens to URLs.
* A Content Security Policy is used to restrict the sources from which browser content can be loaded.

Users should still follow standard security practices when handling personal access tokens and should never use a token with broader permissions than necessary.

## Technical Details

* **Frontend:** HTML, CSS, and JavaScript
* **Runtime:** Browser
* **GitHub API:** GitHub REST API / Git data APIs
* **File Content:** `raw.githubusercontent.com`
* **HTTP Requests:** Browser Fetch API and zip.js HTTP readers
* **Archive Generation:** zip.js
* **Processing:** Client-side
* **Security:** Content Security Policy

ZIP archives are generated locally in the user's browser rather than being created on a remote server.

## Dependencies

The project uses [zip.js](https://gildas-lormeau.github.io/zip.js/) for ZIP archive creation and browser-based file retrieval.

## Browser Compatibility

The application requires a modern browser with support for:

* ES6+ JavaScript
* JavaScript modules, where applicable
* Fetch API
* Promises and async/await
* Blob and URL APIs
* Modern DOM APIs

It should work with current versions of major browsers such as Firefox, Chrome, Chromium-based browsers, Safari, and Microsoft Edge.

## Limitations

* The tool requires an internet connection to communicate with GitHub.
* GitHub API rate limits apply.
* Very large repositories may take longer to process.
* Downloading a large number of files may consume significant browser memory while generating the ZIP archive.
* The current implementation is primarily intended for public repositories.
* GitHub repository URL parsing is limited to supported folder URL formats.
* GitHub availability and API behaviour are outside the control of this application.

## Licence

See the repository's licence file for information about using, modifying, and redistributing this project.
