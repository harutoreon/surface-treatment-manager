require "rails_helper"

RSpec.describe SampleViewHistory, type: :model do
  describe "ファクトリー" do
    let(:history) { FactoryBot.build(:sample_view_history) }

    it "有効なファクトリを持つ" do
      expect(history).to be_valid
    end
  end

  describe "アソシエーション" do
    let(:history) { FactoryBot.build(:sample_view_history) }

    it "user に属する" do
      history.save
      expect(history.user).to be_a(User)
    end

    it "sample に属する" do
      history.save
      expect(history.sample).to be_a(Sample)
    end

    it "user がなければ無効" do
      history.user = nil
      expect(history).not_to be_valid
      expect(history.errors[:user]).to be_present
    end

    it "sample がなければ無効" do
      history.sample = nil
      expect(history).not_to be_valid
      expect(history.errors[:sample]).to be_present
    end
  end

  describe "バリデーション" do
    describe "sample_id の一意性(user_id スコープ)" do
      let(:user)   { FactoryBot.create(:user) }
      let(:sample) { FactoryBot.create(:sample) }
      before { FactoryBot.create(:sample_view_history, user: user, sample: sample) }

      it "同じユーザーが同じサンプルの履歴を重複して持てない" do
        duplicate = FactoryBot.build(:sample_view_history, user: user, sample: sample)
        expect(duplicate).not_to be_valid
        expect(duplicate.errors[:sample_id]).to be_present
      end

      it "別ユーザーなら同じサンプルの履歴を持てる" do
        other = FactoryBot.build(:sample_view_history, user: FactoryBot.create(:user), sample: sample)
        expect(other).to be_valid
      end

      it "同じユーザーでも別サンプルなら履歴を持てる" do
        category_id = sample.category_id
        other = FactoryBot.build(:sample_view_history, user: user, sample: FactoryBot.create(:sample, category_id: category_id))
        expect(other).to be_valid
      end
    end

    describe "#view_count" do
      let(:history) { FactoryBot.build(:sample_view_history) }

      it "0 は有効(境界値)" do
        history.view_count = 0
        expect(history).to be_valid
      end

      it "負数は無効" do
        history.view_count = -1
        expect(history).not_to be_valid
        expect(history.errors[:view_count]).to be_present
      end

      it "小数は無効" do
        history.view_count = 1.5
        expect(history).not_to be_valid
      end

      it "nil は無効" do
        history.view_count = nil
        expect(history).not_to be_valid
      end
    end

    describe "#last_viewed_at" do
      let(:history) { FactoryBot.build(:sample_view_history) }

      it "nil は無効" do
        history.last_viewed_at = nil
        expect(history).not_to be_valid
        expect(history.errors[:last_viewed_at]).to be_present
      end
    end
  end

  describe "データベース制約" do
    let(:user) { FactoryBot.create(:user) }
    let(:sample) { FactoryBot.create(:sample) }
    let(:history) { FactoryBot.build(:sample_view_history, user: user, sample: sample) }
    before { FactoryBot.create(:sample_view_history, user: user, sample: sample) }

    # モデルの validates :sample_id, uniqueness: { scope: :user_id } を validate: false で無効にしても、
    # データベース側でユニークインデックスを検知 (ActiveRecord::RecordNotUnique) できるかの検証
    it "ユニークインデックスにより、バリデーションを迂回しても重複は保存できない" do
      expect { history.save!(validate: false) }
        .to raise_error(ActiveRecord::RecordNotUnique)
    end
  end
end