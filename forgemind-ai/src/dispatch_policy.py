"""Fail-closed cloud dispatch. No account/model has verified free billing in Slice 1.

Keep this boundary independent of Flask, model libraries, and credentials.
Environment flags alone cannot classify a provider as free or approve an unknown tier.
"""
import os


def dispatch_policy(env=None):
    env = os.environ if env is None else env
    return {
        "allow_paid": env.get("AI_ALLOW_PAID_PROVIDERS") == "true",
        "allow_paid_fallback": env.get("AI_ALLOW_PAID_FALLBACK") == "true",
        "require_approval": env.get("AI_PAID_REQUESTS_REQUIRE_APPROVAL") != "false",
    }


def assert_cloud_dispatch_allowed(billing="unknown", env=None, fallback=False):
    policy = dispatch_policy(env)
    if billing == "free":
        return
    if (billing != "paid" or not policy["allow_paid"] or
            (fallback and not policy["allow_paid_fallback"]) or policy["require_approval"]):
        raise RuntimeError("ai_dispatch_blocked")
