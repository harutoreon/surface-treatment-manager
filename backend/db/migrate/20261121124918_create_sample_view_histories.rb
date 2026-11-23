class CreateSampleViewHistories < ActiveRecord::Migration[8.1]
  def change
    create_table :sample_view_histories do |t|
      t.references :user, null: false, foreign_key: true
      t.references :sample, null: false, foreign_key: true
      t.integer :view_count, null: false, default: 0
      t.datetime :last_viewed_at, null: false

      t.timestamps
    end

    add_index :sample_view_histories, [:user_id, :sample_id], unique: true
    add_index :sample_view_histories, [:user_id, :last_viewed_at]
  end
end
