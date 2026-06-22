env "local" {
  src = "file://database/migrations"
  dev = "docker://postgres/16/dev?search_path=public"
  url = "postgres://postgres:passd@postgres:5432/sarathi?sslmode=disable"
  migration {
    dir = "file://database/migrations"
  }
}