# ML Context

Focus: Isolation Forest first, Prophet second. Synthetic history is required for Prophet.

Key rules:
- Use cost estimates from CloudWatch-derived formulas.
- Keep constants in sync with backend cost_estimator.py.
- Target auto-remediation threshold: confidence >= 0.85.
