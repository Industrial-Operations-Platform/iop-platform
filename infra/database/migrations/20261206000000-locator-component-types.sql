-- Up Migration
-- Scoped definitions are independent from canonical installed asset identities.
CREATE TABLE asset_locator.component_types (
 organization_id text NOT NULL, site_id text NOT NULL, id text NOT NULL,
 revision integer NOT NULL CHECK(revision>0),
 code text COLLATE "C" NOT NULL CHECK(length(code) BETWEEN 1 AND 40),
 snapshot jsonb NOT NULL CHECK(octet_length(snapshot::text)<=4096),
 PRIMARY KEY(organization_id,site_id,id),
 UNIQUE(organization_id,site_id,code),
 FOREIGN KEY(organization_id,site_id) REFERENCES platform_core.sites(organization_id,site_id),
 CHECK(snapshot->>'id'=id AND snapshot->>'code'=code AND (snapshot->>'revision')::integer=revision)
);
ALTER TABLE asset_locator.component_types ENABLE ROW LEVEL SECURITY;
ALTER TABLE asset_locator.component_types FORCE ROW LEVEL SECURITY;
CREATE POLICY site_scope ON asset_locator.component_types TO iop_runtime
 USING (organization_id=current_setting('iop.organization_id',true) AND site_id=current_setting('iop.site_id',true))
 WITH CHECK (organization_id=current_setting('iop.organization_id',true) AND site_id=current_setting('iop.site_id',true));
GRANT SELECT(organization_id,site_id,id,revision,code,snapshot),
 INSERT(organization_id,site_id,id,revision,code,snapshot) ON asset_locator.component_types TO iop_runtime;
GRANT UPDATE(revision,code,snapshot) ON asset_locator.component_types TO iop_runtime;
