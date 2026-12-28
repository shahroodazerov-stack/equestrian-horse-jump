# Serves the game to a browser on this computer only, starts the speed test in
# a browser window of its own and writes the report beside the starter.
# Nothing is installed and nothing leaves the computer.
import datetime, functools, glob, http.server, os, shutil, subprocess, sys, tempfile, threading

here = os.path.dirname(os.path.abspath(__file__))
out = os.path.dirname(here)
done = threading.Event()


class Game(http.server.SimpleHTTPRequestHandler):
    extensions_map = {**http.server.SimpleHTTPRequestHandler.extensions_map, '.js': 'text/javascript', '.wasm': 'application/wasm', '.webp': 'image/webp', '.glb': 'model/gltf-binary'}

    # With these the page may share memory between its threads, and the engine works on several cores.
    def end_headers(self):
        self.send_header('Cross-Origin-Opener-Policy', 'same-origin')
        self.send_header('Cross-Origin-Embedder-Policy', 'require-corp')
        super().end_headers()

    def do_POST(self):
        if self.path != '/report':
            self.send_error(404)
            return
        text = self.rfile.read(int(self.headers['Content-Length']))
        name = 'speed-report-' + datetime.datetime.now().strftime('%Y-%m-%d-%H%M') + '.txt'
        with open(os.path.join(out, name), 'wb') as f:
            f.write(text)
        self.send_response(200)
        self.send_header('Content-Type', 'text/plain')
        self.send_header('Content-Length', str(len(name)))
        self.end_headers()
        self.wfile.write(name.encode())
        print('\nDone. The result is in the browser window.')
        print('Every detail is also in', os.path.join(out, name))
        done.set()

    def log_message(self, *_):
        pass


def browser():
    names = ['google-chrome', 'google-chrome-stable', 'chromium', 'chromium-browser', 'microsoft-edge']
    apps = glob.glob('/Applications/Google Chrome.app/Contents/MacOS/Google Chrome') + glob.glob('/Applications/Microsoft Edge.app/Contents/MacOS/Microsoft Edge')
    return next((p for p in [os.environ.get('CHROME'), *apps, *map(shutil.which, names)] if p), None)


found = browser()
if not found:
    sys.exit('Please install Google Chrome and start this again.')
server = http.server.ThreadingHTTPServer(('127.0.0.1', 0), functools.partial(Game, directory=os.path.join(here, 'game')))
threading.Thread(target=server.serve_forever, daemon=True).start()
url = 'http://localhost:%d/?%s&unlimited' % (server.server_port, os.environ.get('SPEED', 'speed'))
profile = tempfile.mkdtemp(prefix='last-stride-speed-')
# The limit of the display is lifted, so that a fast card shows how fast it is.
window = subprocess.Popen([found, '--user-data-dir=' + profile, '--no-first-run', '--no-default-browser-check', '--start-fullscreen', '--disable-gpu-vsync', '--disable-frame-rate-limit', '--force_high_performance_gpu', '--disable-background-timer-throttling', '--disable-renderer-backgrounding', '--app=' + url, *os.environ.get('FLAGS', '').split()], stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL)
print('The speed test runs in the browser window. It takes about ten minutes.')
print('Please plug in a laptop, close other programs and leave the window in front.')
while not done.is_set() and window.poll() is None:
    done.wait(1)
if done.is_set() and window.poll() is None:
    print('Close the browser window when you have read it.')
    window.wait()
shutil.rmtree(profile, ignore_errors=True)
