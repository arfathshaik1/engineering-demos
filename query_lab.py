"""Reproducible index experiment. Run with python3 query_lab.py."""
import sqlite3
from time import perf_counter
from statistics import median

db = sqlite3.connect(':memory:', cached_statements=0)
db.execute('CREATE TABLE jobs(id INTEGER PRIMARY KEY, region INTEGER, day INTEGER, amount INTEGER)')
db.executemany('INSERT INTO jobs VALUES (?,?,?,?)',
               ((i, i % 50, i // 500, (i * 37) % 1000) for i in range(100000)))
query = 'SELECT count(*), sum(amount) FROM jobs WHERE region = ? AND day BETWEEN ? AND ?'
args = (7, 25, 31)

def measure():
    print(db.execute('EXPLAIN QUERY PLAN ' + query, args).fetchone()[3])
    times = []
    for _ in range(21):
        start = perf_counter()
        result = db.execute(query, args).fetchone()
        times.append((perf_counter() - start) * 1000)
    print(f'{result[0]} matches, total {result[1]}, median {median(times):.3f} ms')
    return result

before = measure()
db.execute('CREATE INDEX region_day ON jobs(region, day)')
after = measure()
assert before == after and before[0] == 70
