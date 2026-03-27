import os, signal

lines = os.popen('tasklist /fi "imagename eq python.exe" /nh').read().split('\n')
for line in lines:
  if 'python' in line:
    pid = int(line.split()[1])
    try:
      os.kill(pid, signal.SIGTERM)
    except:
      pass