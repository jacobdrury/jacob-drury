# Wrangler deploys the Worker. This points the domain at it, and Cloudflare adds
# the DNS record and certificate.
resource "cloudflare_workers_custom_domain" "site" {
  account_id = local.account_id
  zone_id    = local.zone_id
  hostname   = local.domain
  service    = "jacob-drury"
}

# The redirect below only runs on proxied traffic.
resource "cloudflare_dns_record" "www" {
  zone_id = local.zone_id
  name    = "www.${local.domain}"
  type    = "CNAME"
  content = local.domain
  proxied = true
  ttl     = 1
}

resource "cloudflare_ruleset" "redirects" {
  zone_id = local.zone_id
  name    = "Redirects"
  kind    = "zone"
  phase   = "http_request_dynamic_redirect"

  rules = [
    for rule in [
      {
        ref         = "www_to_apex"
        description = "Send www to ${local.domain}"
        expression  = "(http.host eq \"www.${local.domain}\")"
      },
      {
        ref         = "http_to_https"
        description = "Send HTTP to HTTPS"
        expression  = "(http.host eq \"${local.domain}\" and not ssl)"
      },
      ] : merge(rule, {
        action = "redirect"
        action_parameters = {
          from_value = {
            status_code           = 301
            preserve_query_string = true
            target_url = {
              expression = "concat(\"https://${local.domain}\", http.request.uri.path)"
            }
          }
        }
    })
  ]
}
