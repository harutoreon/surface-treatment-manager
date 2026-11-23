# This file is auto-generated from the current state of the database. Instead
# of editing this file, please use the migrations feature of Active Record to
# incrementally modify your database, and then regenerate this schema definition.
#
# This file is the source Rails uses to define your schema when running `bin/rails
# db:schema:load`. When creating a new database, `bin/rails db:schema:load` tends to
# be faster and is potentially less error prone than running all of your
# migrations from scratch. Old migrations may fail to apply correctly if those
# migrations use external dependencies or application code.
#
# It's strongly recommended that you check this file into your version control system.

ActiveRecord::Schema[8.1].define(version: 2026_11_21_124918) do
  # These are extensions that must be enabled in order to support this database
  enable_extension "pg_catalog.plpgsql"

  create_table "active_storage_attachments", force: :cascade do |t|
    t.bigint "blob_id", null: false
    t.datetime "created_at", null: false
    t.string "name", null: false
    t.bigint "record_id", null: false
    t.string "record_type", null: false
    t.index ["blob_id"], name: "index_active_storage_attachments_on_blob_id"
    t.index ["record_type", "record_id", "name", "blob_id"], name: "index_active_storage_attachments_uniqueness", unique: true
  end

  create_table "active_storage_blobs", force: :cascade do |t|
    t.bigint "byte_size", null: false
    t.string "checksum"
    t.string "content_type"
    t.datetime "created_at", null: false
    t.string "filename", null: false
    t.string "key", null: false
    t.text "metadata"
    t.string "service_name", null: false
    t.index ["key"], name: "index_active_storage_blobs_on_key", unique: true
  end

  create_table "active_storage_variant_records", force: :cascade do |t|
    t.bigint "blob_id", null: false
    t.string "variation_digest", null: false
    t.index ["blob_id", "variation_digest"], name: "index_active_storage_variant_records_uniqueness", unique: true
  end

  create_table "categories", force: :cascade do |t|
    t.datetime "created_at", null: false
    t.string "item"
    t.string "summary"
    t.datetime "updated_at", null: false
  end

  create_table "comments", force: :cascade do |t|
    t.text "body"
    t.string "commenter"
    t.datetime "created_at", null: false
    t.string "department"
    t.bigint "sample_id", null: false
    t.datetime "updated_at", null: false
    t.bigint "user_id", null: false
    t.index ["sample_id"], name: "index_comments_on_sample_id"
    t.index ["user_id"], name: "index_comments_on_user_id"
  end

  create_table "departments", force: :cascade do |t|
    t.datetime "created_at", null: false
    t.string "name"
    t.datetime "updated_at", null: false
  end

  create_table "makers", force: :cascade do |t|
    t.string "address"
    t.datetime "created_at", null: false
    t.string "email"
    t.string "fax_number"
    t.string "home_page"
    t.string "manufacturer_rep"
    t.string "name"
    t.string "phone_number"
    t.string "postal_code"
    t.datetime "updated_at", null: false
  end

  create_table "sample_view_histories", force: :cascade do |t|
    t.bigint "user_id", null: false
    t.bigint "sample_id", null: false
    t.integer "view_count", default: 0, null: false
    t.datetime "last_viewed_at", null: false
    t.datetime "created_at", null: false
    t.datetime "updated_at", null: false
    t.index ["sample_id"], name: "index_sample_view_histories_on_sample_id"
    t.index ["user_id", "last_viewed_at"], name: "index_sample_view_histories_on_user_id_and_last_viewed_at"
    t.index ["user_id", "sample_id"], name: "index_sample_view_histories_on_user_id_and_sample_id", unique: true
    t.index ["user_id"], name: "index_sample_view_histories_on_user_id"
  end

  create_table "samples", force: :cascade do |t|
    t.bigint "category_id", null: false
    t.string "color"
    t.datetime "created_at", null: false
    t.string "feature"
    t.string "film_thickness"
    t.string "hardness"
    t.bigint "maker_id", null: false
    t.string "name"
    t.string "summary"
    t.datetime "updated_at", null: false
    t.index ["category_id"], name: "index_samples_on_category_id"
    t.index ["maker_id"], name: "index_samples_on_maker_id"
  end

  create_table "users", force: :cascade do |t|
    t.boolean "admin", default: false
    t.datetime "created_at", null: false
    t.string "department"
    t.string "name"
    t.string "password_digest"
    t.datetime "updated_at", null: false
    t.index ["name"], name: "index_users_on_name"
  end

  add_foreign_key "active_storage_attachments", "active_storage_blobs", column: "blob_id"
  add_foreign_key "active_storage_variant_records", "active_storage_blobs", column: "blob_id"
  add_foreign_key "comments", "samples"
  add_foreign_key "comments", "users"
  add_foreign_key "sample_view_histories", "samples"
  add_foreign_key "sample_view_histories", "users"
  add_foreign_key "samples", "categories"
  add_foreign_key "samples", "makers"
end
