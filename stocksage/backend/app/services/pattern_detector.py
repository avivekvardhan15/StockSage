"""
Detects financial patterns from quarterly data.
No AI involved — just comparing numbers across quarters.
"""


def detect_margin_trend(financials: dict) -> dict | None:
    quarterly = financials.get("quarterly", {})
    if len(quarterly) < 2:
        return None

    margins = []
    for period, data in sorted(quarterly.items(), reverse=True):
        rev = data.get("Total Revenue", 0)
        net = data.get("Net Income", 0)
        if rev and rev > 0:
            margins.append(net / rev)

    if len(margins) < 2:
        return None

    n = min(3, len(margins) - 1)
    if all(margins[i] < margins[i + 1] for i in range(n)):
        return {
            "pattern_name": "Declining Margins",
            "description": "Net margins have been declining over recent quarters.",
            "severity": "warning",
        }
    if all(margins[i] > margins[i + 1] for i in range(n)):
        return {
            "pattern_name": "Improving Margins",
            "description": "Net margins have been improving over recent quarters.",
            "severity": "positive",
        }
    return None


def detect_revenue_growth_trend(financials: dict) -> dict | None:
    quarterly = financials.get("quarterly", {})
    if len(quarterly) < 3:
        return None

    revenues = []
    for period in sorted(quarterly.keys(), reverse=True):
        rev = quarterly[period].get("Total Revenue")
        if rev:
            revenues.append(rev)

    if len(revenues) < 3:
        return None

    # QoQ growth rates
    growths = []
    for i in range(len(revenues) - 1):
        if revenues[i + 1] != 0:
            growths.append((revenues[i] - revenues[i + 1]) / abs(revenues[i + 1]) * 100)

    if len(growths) >= 2:
        if growths[0] > growths[1]:
            return {
                "pattern_name": "Accelerating Revenue Growth",
                "description": "Revenue growth rate is increasing quarter over quarter.",
                "severity": "positive",
            }
        if growths[0] < growths[1] and growths[0] < 0:
            return {
                "pattern_name": "Decelerating Revenue",
                "description": "Revenue growth is slowing down or declining.",
                "severity": "warning",
            }
    return None


def detect_debt_trend(financials: dict) -> dict | None:
    balance = financials.get("balance_sheet", {})
    if len(balance) < 2:
        return None

    debts = []
    for period in sorted(balance.keys(), reverse=True):
        debt = balance[period].get("Total Debt") or balance[period].get("Long Term Debt", 0)
        debts.append(debt or 0)

    if len(debts) < 2 or all(d == 0 for d in debts):
        return None

    if debts[0] > debts[1] * 1.15:
        return {
            "pattern_name": "Rising Debt",
            "description": "Total debt has increased significantly in recent periods.",
            "severity": "warning",
        }
    if debts[0] < debts[1] * 0.85:
        return {
            "pattern_name": "Debt Reduction",
            "description": "Company has been reducing its debt levels.",
            "severity": "positive",
        }
    return None


def detect_all_patterns(financials: dict) -> list[dict]:
    results = []
    for fn in [detect_margin_trend, detect_revenue_growth_trend, detect_debt_trend]:
        p = fn(financials)
        if p:
            results.append(p)
    return results
