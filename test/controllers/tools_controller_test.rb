require "test_helper"

class ToolsControllerTest < ActionDispatch::IntegrationTest
  test "should get compress" do
    get tools_compress_url
    assert_response :success
  end
end
