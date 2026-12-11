-- The site's language kept on the account (docs/merise.md, section 7): the pages after sign-in
-- and the emails use it. Accounts made before it existed were all French.
ALTER TABLE users
  ADD COLUMN language ENUM('fr', 'en') NOT NULL DEFAULT 'fr';
