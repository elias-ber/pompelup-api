# PompelUp API (repo complémentaire à pompelup)

## Lancer avec Docker

Il faut seulement Docker : PostgreSQL et les tables sont créés automatiquement.

1. Copier `.example.env` en `.env` et adapter les deux secrets JWT. `HOST` et `DATABASE_URL` sont ignorés par Docker.
2. Démarrer :

```bash
docker compose up -d --build
```

L'API répond sur `http://127.0.0.1:3000` (`http://10.0.2.2:3000` depuis l'émulateur Android).

```bash
docker compose logs -f api   # voir les logs
docker compose down          # arrêter, en gardant les données
docker compose down -v       # arrêter et supprimer les données
```

`database.sql` n'est exécuté qu'à la création de la base : après une modification du schéma, il faut repartir de zéro avec `docker compose down -v`.
