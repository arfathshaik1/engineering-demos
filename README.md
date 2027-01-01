# Engineering demos · Arfath Shaik

[Portfolio](https://arfathshaik.netlify.app/) · [GitHub profile](https://github.com/arfathshaik1)

Three browser demos and two command-line exercises explore a common question. **How do you know a change preserved the result you care about?** In Order Desk, recording payment must leave stock alone. In SQLite, adding an index must preserve both the count and the sum.

| Try the hosted demo | Inspect the source | Check the behaviour |
| --- | --- | --- |
| [Order Desk](https://arfathshaik.netlify.app/dashboard) | [dashboard.html](dashboard.html) | Reserve stock once per order |
| [Ember & Lime](https://arfathshaik.netlify.app/menu) | [menu.html](menu.html) | Keep basket contents across filters |
| [Pod readiness](https://arfathshaik.netlify.app/pods) | [pods.html](pods.html) | Distinguish running from ready |

**Run locally** — Download and extract the repository, then open [index.html](index.html) in a modern browser. No server, account or package installation is needed to try the demos. Reloading clears changes. Use fictional inputs only.

These independent projects use synthetic data and were developed with AI assistance. All examples run locally. The [browser checks](tests/browser.cjs) and [command-line checks](tests/samples.sh) document the expected behaviour.

![Order Desk showing nine sample orders summarised by payment status and daily receipts](docs/dashboard.png)

## Order Desk · dashboard.html

A shop needs to reserve stock before a customer pays. If stock were deducted only on payment, a second customer could order units already promised to the first.

The orders array is the source of truth. Each product starts with 50 units. Stock subtracts all ordered quantities, including unpaid ones. A null day means pending, zero means paid today. Marking an order paid changes only its day. The render function derives totals from all orders, then filters the rows used by the table and CSV. This keeps a search from changing the dashboard totals. Recomputing works for a small dataset and costs a scan on each edit.

| Step after reset | Journals available | Received | Outstanding |
|---|---:|---:|---:|
| Initial nine orders | 38 | ₹11,100 | ₹2,200 |
| Add two journals for North Shop | 36 | ₹11,100 | ₹3,100 |
| Mark order 110 paid | 36 | ₹12,000 | ₹2,200 |

Try 39 journals first. The stock check should refuse the order. Search for North and export after payment. Expect one data row. The CSV writer relies on the restricted alias alphabet and fixed product names. Broader inputs would require proper CSV escaping and spreadsheet-safe handling.

This is a single-tab simulation. A shared version would need authenticated users, persistent orders and an atomic reservation check to prevent concurrent overselling. Payments are simulated and invoices are illustrative.

## Ember & Lime · menu.html

Filtering the catalogue should never remove a dish from the basket. The six fixed dishes have corresponding quantities at the same array positions. Filters only hide cards. The update function computes the count, total and review dialog from the full quantity array.

Add paneer tikka (₹230), switch to Drinks and add mint lime soda (₹90). Review must include both dishes and total ₹320. Clear the basket and review becomes disabled. A changing catalogue would need stable dish IDs and server-side price validation. There is no checkout or restaurant connection.

![Order review showing paneer tikka and mint lime soda for a total of ₹320](docs/menu.png)

## Pod readiness · pods.html

The sample contains two running pods. Only one has Ready=True. Change the worker condition to True and check again. The ready count increases from one to two while the three recorded restarts remain. The parser sums regular container restart counts only. It accepts a simplified JSON shape and never connects to Kubernetes.

## SQL, logs and incident exercises

- [query_lab.py](query_lab.py) creates 100,000 synthetic rows in memory. Compare SQLite query plans before and after indexing region and day. Equality on region narrows the search before the day range. Each measurement uses 21 runs. Verify both aggregate values before interpreting timing. Results depend on the machine and SQLite version. No Oracle or production performance claim is implied.
- [analyze.sh](analyze.sh) reads whitespace-delimited records with time, level, service and message. It checks field count and level only. The fixture contains three errors across five records. Group order may vary.
- [challenges.js](challenges.js) contains fictional scenario data for the portfolio lab. It is a reading sample without a standalone user interface.

## Reproduce the checks

From this directory with Python 3.8+, POSIX sh and awk, run:

~~~sh
python3 query_lab.py
sh analyze.sh < sample.log
sh tests/samples.sh
~~~

For browser checks use Node.js 22 or 24 with npm. Installation requires internet access. The demos themselves need no dependencies.

~~~sh
npm ci
npx playwright install chromium
npm test
~~~

With an existing Chrome installation, skip the browser download and run `CHROME_CHANNEL=chrome npm test` on macOS or Linux. Tests run at 390 and 1440 CSS pixels. They cover invalid aliases, stock limits, payment, filtered export, reset, basket retention, clearing, pod conditions and invalid JSON. They do not exercise printing, a real payment or a live cluster.

## License

[MIT](LICENSE) © 2027 Arfath Shaik.
