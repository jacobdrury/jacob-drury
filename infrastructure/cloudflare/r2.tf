# Made by hand, because the backend needs the bucket before the first run.
import {
  to = cloudflare_r2_bucket.tofu_state
  id = "${local.account_id}/jacob-drury-tofu-state/default"
}

resource "cloudflare_r2_bucket" "tofu_state" {
  account_id = local.account_id
  name       = "jacob-drury-tofu-state"

  lifecycle {
    prevent_destroy = true
  }
}
