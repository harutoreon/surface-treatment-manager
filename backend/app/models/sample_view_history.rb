class SampleViewHistory < ApplicationRecord
  belongs_to :user
  belongs_to :sample

  validates :sample_id, uniqueness: { scope: :user_id }
  validates :view_count, numericality: { only_integer: true, greater_than_or_equal_to: 0 }
  validates :last_viewed_at, presence: true

  def self.record!(user:, sample:)
    history = create_or_find_by!(user: user, sample: sample) do |h|
      h.last_viewed_at = Time.current
    end

    update_counters(history.id, view_count: 1, touch: last_viewed_at)
  end
end
