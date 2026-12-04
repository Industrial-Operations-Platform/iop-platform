-- Up Migration
CREATE TABLE oip.saved_equipment_searches (
 organization_id text COLLATE "C" NOT NULL,
 site_id text COLLATE "C" NOT NULL,
 source_id text COLLATE "C" NOT NULL,
 user_id text COLLATE "C" NOT NULL,
 search_id uuid NOT NULL,
 name text NOT NULL CHECK (length(name) BETWEEN 1 AND 80),
 sector text NOT NULL CHECK (length(sector)<=4096),
 area text NOT NULL CHECK (length(area)<=4096),
 codes jsonb NOT NULL CHECK (jsonb_typeof(codes)='array' AND jsonb_array_length(codes) BETWEEN 2 AND 100),
 created_at timestamptz NOT NULL DEFAULT clock_timestamp(),
 removed_at timestamptz,
 PRIMARY KEY (organization_id,site_id,source_id,user_id,search_id),
 FOREIGN KEY (organization_id,site_id) REFERENCES platform_core.sites(organization_id,site_id),
 FOREIGN KEY (organization_id,user_id) REFERENCES users_rbac.organization_memberships(organization_id,user_id)
);
ALTER TABLE oip.saved_equipment_searches ENABLE ROW LEVEL SECURITY;
ALTER TABLE oip.saved_equipment_searches FORCE ROW LEVEL SECURITY;
CREATE POLICY personal_equipment_search_scope ON oip.saved_equipment_searches TO iop_runtime
 USING (organization_id=current_setting('iop.organization_id',true)
   AND site_id=current_setting('iop.site_id',true) AND user_id=current_setting('iop.user_id',true))
 WITH CHECK (organization_id=current_setting('iop.organization_id',true)
   AND site_id=current_setting('iop.site_id',true) AND user_id=current_setting('iop.user_id',true));
REVOKE ALL ON oip.saved_equipment_searches FROM PUBLIC;
GRANT SELECT(organization_id,site_id,source_id,user_id,search_id,name,sector,area,codes,created_at,removed_at),
 INSERT(organization_id,site_id,source_id,user_id,search_id,name,sector,area,codes)
 ON oip.saved_equipment_searches TO iop_runtime;
GRANT UPDATE(removed_at) ON oip.saved_equipment_searches TO iop_runtime;
